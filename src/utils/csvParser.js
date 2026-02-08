import { TRANSACTION_TYPES, PHASES } from '../context/WheelContext';

/**
 * Parse a CSV file and extract options transactions
 * Supports common broker CSV formats: Schwab, Fidelity, TD Ameritrade, Robinhood, etc.
 */

// Common column name mappings across brokers
const COLUMN_MAPPINGS = {
    date: ['date', 'trade date', 'transaction date', 'activity date', 'settlement date', 'time'],
    symbol: ['symbol', 'ticker', 'underlying', 'underlying symbol', 'stock'],
    description: ['description', 'action', 'activity', 'transaction', 'type', 'transaction type'],
    quantity: ['quantity', 'qty', 'contracts', 'amount', 'shares'],
    price: ['price', 'premium', 'trade price', 'avg price', 'average price'],
    strike: ['strike', 'strike price'],
    type: ['type', 'put/call', 'option type', 'call/put'],
    action: ['action', 'side', 'buy/sell', 'transaction type']
};

/**
 * Normalize column names to lowercase and trim
 */
function normalizeHeaders(headers) {
    return headers.map(h => h.toLowerCase().trim());
}

/**
 * Find column index by checking multiple possible names
 */
function findColumn(headers, possibleNames) {
    for (const name of possibleNames) {
        const idx = headers.indexOf(name);
        if (idx !== -1) return idx;
    }
    return -1;
}

/**
 * Parse CSV string into array of rows
 */
function parseCSV(csvText) {
    const lines = csvText.split(/\r?\n/).filter(line => line.trim());
    if (lines.length < 2) return { headers: [], rows: [] };

    // Simple CSV parser (handles basic cases)
    const parseLine = (line) => {
        const result = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        result.push(current.trim());
        return result;
    };

    const headers = normalizeHeaders(parseLine(lines[0]));
    const rows = lines.slice(1).map(parseLine);

    return { headers, rows };
}

/**
 * Detect transaction type from description
 */
function detectTransactionType(description, action) {
    const desc = (description || '').toLowerCase();
    const act = (action || '').toLowerCase();

    // Detect if it's a PUT or CALL
    const isPut = desc.includes('put') || desc.includes(' p ');
    const isCall = desc.includes('call') || desc.includes(' c ');

    // Detect if it's BUY or SELL
    const isSell = act.includes('sell') || desc.includes('sold') || desc.includes('sell to open') || desc.includes('sto');
    const isBuy = act.includes('buy') || desc.includes('bought') || desc.includes('buy to close') || desc.includes('btc');

    // Detect assignment/exercise
    const isAssignment = desc.includes('assignment') || desc.includes('assigned') || desc.includes('exercise');
    const isExpiration = desc.includes('expir') || desc.includes('worthless');
    const isCalledAway = desc.includes('called away') || desc.includes('call assignment');

    if (isAssignment && isPut) return TRANSACTION_TYPES.ASSIGNED;
    if (isCalledAway || (isAssignment && isCall)) return TRANSACTION_TYPES.SHARES_CALLED_AWAY;
    if (isExpiration && isPut) return TRANSACTION_TYPES.PUT_EXPIRED;
    if (isExpiration && isCall) return TRANSACTION_TYPES.CALL_EXPIRED;
    if (isSell && isPut) return TRANSACTION_TYPES.SELL_PUT;
    if (isSell && isCall) return TRANSACTION_TYPES.SELL_CALL;

    // Stock transactions
    if (desc.includes('buy') && !isPut && !isCall) return TRANSACTION_TYPES.BUY_STOCK;

    return null;
}

/**
 * Extract strike price from description
 * e.g., "AAPL 180 PUT" -> 180
 */
function extractStrikePrice(description) {
    const patterns = [
        /\$?(\d+\.?\d*)\s*(put|call|p|c)/i,
        /(put|call|p|c)\s*\$?(\d+\.?\d*)/i,
        /strike[:\s]*\$?(\d+\.?\d*)/i
    ];

    for (const pattern of patterns) {
        const match = description.match(pattern);
        if (match) {
            const price = parseFloat(match[1]) || parseFloat(match[2]);
            if (price > 0) return price;
        }
    }
    return null;
}

/**
 * Extract ticker from description
 * e.g., "AAPL 180 PUT" -> AAPL
 */
function extractTicker(description, symbolColumn) {
    if (symbolColumn) return symbolColumn.toUpperCase();

    // Try to find ticker at start of description
    const match = (description || '').match(/^([A-Z]{1,5})\b/);
    return match ? match[1] : null;
}

/**
 * Parse date string to ISO format
 */
function parseDate(dateStr) {
    if (!dateStr) return new Date().toISOString();

    // Try common date formats
    const parsed = new Date(dateStr);
    if (!isNaN(parsed.getTime())) {
        return parsed.toISOString();
    }

    // Try MM/DD/YYYY format
    const parts = dateStr.split(/[\/\-]/);
    if (parts.length === 3) {
        const [m, d, y] = parts;
        const date = new Date(y.length === 2 ? `20${y}` : y, m - 1, d);
        if (!isNaN(date.getTime())) {
            return date.toISOString();
        }
    }

    return new Date().toISOString();
}

/**
 * Main function to parse broker CSV and return transactions grouped by ticker
 */
export function parseBrokerCSV(csvText) {
    const { headers, rows } = parseCSV(csvText);

    if (rows.length === 0) {
        return { error: 'No data found in CSV', transactions: [] };
    }

    // Find relevant columns
    const dateIdx = findColumn(headers, COLUMN_MAPPINGS.date);
    const symbolIdx = findColumn(headers, COLUMN_MAPPINGS.symbol);
    const descIdx = findColumn(headers, COLUMN_MAPPINGS.description);
    const qtyIdx = findColumn(headers, COLUMN_MAPPINGS.quantity);
    const priceIdx = findColumn(headers, COLUMN_MAPPINGS.price);
    const strikeIdx = findColumn(headers, COLUMN_MAPPINGS.strike);
    const actionIdx = findColumn(headers, COLUMN_MAPPINGS.action);

    const transactions = [];
    const skipped = [];

    for (const row of rows) {
        if (row.length < 2) continue;

        const description = descIdx >= 0 ? row[descIdx] : '';
        const action = actionIdx >= 0 ? row[actionIdx] : '';

        // Detect transaction type
        const type = detectTransactionType(description, action);
        if (!type) {
            skipped.push({ row, reason: 'Unknown transaction type' });
            continue;
        }

        // Extract data
        const ticker = extractTicker(description, symbolIdx >= 0 ? row[symbolIdx] : null);
        if (!ticker) {
            skipped.push({ row, reason: 'Could not find ticker' });
            continue;
        }

        const date = parseDate(dateIdx >= 0 ? row[dateIdx] : null);
        const quantity = Math.abs(parseInt(qtyIdx >= 0 ? row[qtyIdx] : '1') || 1);
        const price = Math.abs(parseFloat(priceIdx >= 0 ? row[priceIdx] : '0') || 0);
        const strike = strikeIdx >= 0 ? parseFloat(row[strikeIdx]) : extractStrikePrice(description);

        transactions.push({
            type,
            ticker,
            date,
            contracts: quantity,
            premium: [TRANSACTION_TYPES.SELL_PUT, TRANSACTION_TYPES.SELL_CALL].includes(type) ? price : undefined,
            strikePrice: strike,
            rawDescription: description
        });
    }

    // Group by ticker
    const grouped = {};
    for (const tx of transactions) {
        if (!grouped[tx.ticker]) {
            grouped[tx.ticker] = [];
        }
        grouped[tx.ticker].push(tx);
    }

    return {
        transactions,
        grouped,
        skipped,
        totalParsed: transactions.length,
        totalSkipped: skipped.length
    };
}

/**
 * Convert parsed transactions to wheel format
 */
export function transactionsToWheel(ticker, transactions, sharesPerContract = 100) {
    // Sort by date
    const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));

    // Determine current phase based on transactions
    let phase = PHASES.SELLING_PUT;
    let assignmentPrice = null;

    for (const tx of sorted) {
        if (tx.type === TRANSACTION_TYPES.ASSIGNED || tx.type === TRANSACTION_TYPES.BUY_STOCK) {
            phase = PHASES.HOLDING_STOCK;
            assignmentPrice = tx.strikePrice || tx.price;
        } else if (tx.type === TRANSACTION_TYPES.SELL_CALL && phase === PHASES.HOLDING_STOCK) {
            phase = PHASES.SELLING_CALL;
        } else if (tx.type === TRANSACTION_TYPES.SHARES_CALLED_AWAY) {
            phase = PHASES.COMPLETED;
        } else if (tx.type === TRANSACTION_TYPES.CALL_EXPIRED) {
            phase = PHASES.HOLDING_STOCK;
        } else if (tx.type === TRANSACTION_TYPES.PUT_EXPIRED) {
            phase = PHASES.SELLING_PUT;
        }
    }

    // Format transactions for wheel
    const wheelTransactions = sorted.map(tx => ({
        type: tx.type,
        date: tx.date,
        contracts: tx.contracts,
        premium: tx.premium,
        strikePrice: tx.strikePrice
    }));

    return {
        ticker,
        phase,
        assignmentPrice,
        transactions: wheelTransactions,
        contracts: sorted[0]?.contracts || 1,
        sharesPerContract
    };
}
