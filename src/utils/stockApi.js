// Finnhub API integration for real-time stock prices
const FINNHUB_API_KEY = import.meta.env.VITE_FINNHUB_API_KEY;
const BASE_URL = 'https://finnhub.io/api/v1';

// Cache for stock prices (avoid hammering API)
const priceCache = new Map();
const CACHE_DURATION = 60000; // 1 minute

/**
 * Fetch current stock quote from Finnhub
 * @param {string} symbol - Stock ticker symbol (e.g., "AAPL")
 * @returns {Promise<{price: number, change: number, changePercent: number, high: number, low: number}>}
 */
export async function getStockQuote(symbol) {
    const upperSymbol = symbol.toUpperCase();

    // Check cache first
    const cached = priceCache.get(upperSymbol);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        return cached.data;
    }

    try {
        const response = await fetch(
            `${BASE_URL}/quote?symbol=${upperSymbol}&token=${FINNHUB_API_KEY}`
        );

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();

        // Finnhub returns: c (current), d (change), dp (change %), h (high), l (low), o (open), pc (previous close)
        if (!data.c || data.c === 0) {
            throw new Error('No price data available');
        }

        const quote = {
            price: data.c,
            change: data.d,
            changePercent: data.dp,
            high: data.h,
            low: data.l,
            open: data.o,
            previousClose: data.pc
        };

        // Cache the result
        priceCache.set(upperSymbol, {
            data: quote,
            timestamp: Date.now()
        });

        return quote;
    } catch (error) {
        console.error(`Failed to fetch quote for ${symbol}:`, error);

        // Return cached data if available, even if stale
        if (cached) {
            return cached.data;
        }

        return null;
    }
}

/**
 * Fetch quotes for multiple symbols
 * @param {string[]} symbols - Array of ticker symbols
 * @returns {Promise<Map<string, object>>}
 */
export async function getBatchQuotes(symbols) {
    const results = new Map();

    // Finnhub free tier doesn't have batch endpoint, so we fetch sequentially
    // with a small delay to avoid rate limiting
    for (const symbol of symbols) {
        const quote = await getStockQuote(symbol);
        if (quote) {
            results.set(symbol.toUpperCase(), quote);
        }
        // Small delay between requests (Finnhub free tier: 60 calls/minute)
        await new Promise(resolve => setTimeout(resolve, 100));
    }

    return results;
}

/**
 * Calculate profit/loss based on current price and cost basis
 * @param {number} currentPrice - Current stock price
 * @param {number} costBasis - Your adjusted cost basis
 * @param {number} shares - Number of shares (contracts * 100)
 * @returns {{profit: number, profitPercent: number, isProfit: boolean}}
 */
export function calculateProfitLoss(currentPrice, costBasis, shares = 100) {
    const profit = (currentPrice - costBasis) * shares;
    const profitPercent = ((currentPrice - costBasis) / costBasis) * 100;

    return {
        profit,
        profitPercent,
        isProfit: profit >= 0
    };
}

/**
 * Format price for display
 * @param {number} price 
 * @returns {string}
 */
export function formatPrice(price) {
    if (price === null || price === undefined) return '—';
    return `$${price.toFixed(2)}`;
}

/**
 * Format change for display with color hint
 * @param {number} change 
 * @param {number} changePercent 
 * @returns {{text: string, isPositive: boolean}}
 */
export function formatChange(change, changePercent) {
    if (change === null || change === undefined) {
        return { text: '—', isPositive: true };
    }

    const sign = change >= 0 ? '+' : '';
    return {
        text: `${sign}${change.toFixed(2)} (${sign}${changePercent.toFixed(2)}%)`,
        isPositive: change >= 0
    };
}
