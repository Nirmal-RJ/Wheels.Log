import { useState, useCallback } from 'react';
import { useWheel, TRANSACTION_TYPES } from '../../context/WheelContext';
import { parseBrokerCSV, transactionsToWheel } from '../../utils/csvParser';
import { X, Upload, FileText, Check, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';

export default function CSVImportForm({ onClose }) {
    const { importWheel } = useWheel();

    const [dragActive, setDragActive] = useState(false);
    const [parseResult, setParseResult] = useState(null);
    const [selectedTickers, setSelectedTickers] = useState({});
    const [importing, setImporting] = useState(false);
    const [showSkipped, setShowSkipped] = useState(false);
    const [error, setError] = useState(null);

    const handleDrag = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    }, []);

    const processFile = useCallback((file) => {
        if (!file) return;

        setError(null);
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const result = parseBrokerCSV(e.target.result);
                setParseResult(result);

                // Auto-select all tickers
                const selections = {};
                Object.keys(result.grouped || {}).forEach(ticker => {
                    selections[ticker] = true;
                });
                setSelectedTickers(selections);
            } catch (err) {
                setError(`Failed to parse CSV: ${err.message}`);
            }
        };

        reader.onerror = () => {
            setError('Failed to read file');
        };

        reader.readAsText(file);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        const file = e.dataTransfer?.files?.[0];
        if (file && (file.name.endsWith('.csv') || file.type === 'text/csv')) {
            processFile(file);
        } else {
            setError('Please upload a CSV file');
        }
    }, [processFile]);

    const handleFileInput = useCallback((e) => {
        const file = e.target.files?.[0];
        if (file) {
            processFile(file);
        }
    }, [processFile]);

    const handleImport = async () => {
        if (!parseResult?.grouped) return;

        setImporting(true);

        try {
            for (const [ticker, transactions] of Object.entries(parseResult.grouped)) {
                if (!selectedTickers[ticker]) continue;

                // Convert parsed transactions to wheel format
                const wheelData = transactionsToWheel(ticker, transactions);

                // Import the wheel with all transactions
                importWheel(wheelData);

                // Small delay between imports
                await new Promise(r => setTimeout(r, 50));
            }

            onClose();
        } catch (err) {
            setError(`Import failed: ${err.message}`);
        } finally {
            setImporting(false);
        }
    };

    const toggleTicker = (ticker) => {
        setSelectedTickers(prev => ({
            ...prev,
            [ticker]: !prev[ticker]
        }));
    };

    const getTransactionLabel = (type) => {
        switch (type) {
            case TRANSACTION_TYPES.SELL_PUT: return 'Sell Put';
            case TRANSACTION_TYPES.PUT_EXPIRED: return 'Put Expired';
            case TRANSACTION_TYPES.ASSIGNED: return 'Assigned';
            case TRANSACTION_TYPES.BUY_STOCK: return 'Buy Stock';
            case TRANSACTION_TYPES.SELL_CALL: return 'Sell Call';
            case TRANSACTION_TYPES.CALL_EXPIRED: return 'Call Expired';
            case TRANSACTION_TYPES.SHARES_CALLED_AWAY: return 'Called Away';
            default: return type;
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content max-w-2xl" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="p-6 border-b border-border">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
                                Import from CSV
                                <span className="text-xs bg-action/20 text-action px-2 py-0.5 rounded-full border border-action/30">
                                    BETA
                                </span>
                            </h2>
                            <p className="text-sm text-text-secondary mt-1">
                                Upload your broker's transaction export
                            </p>
                        </div>
                        <button onClick={onClose} className="p-1 hover:bg-tertiary rounded">
                            <X className="w-5 h-5 text-text-secondary" />
                        </button>
                    </div>
                </div>

                <div className="p-6">
                    {!parseResult ? (
                        <>
                            {/* Drop Zone */}
                            <div
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                                className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${dragActive
                                    ? 'border-action bg-action/10'
                                    : 'border-border hover:border-text-secondary'
                                    }`}
                            >
                                <Upload className={`w-12 h-12 mx-auto mb-4 ${dragActive ? 'text-action' : 'text-text-secondary'}`} />
                                <p className="text-text-primary font-medium mb-2">
                                    Drag & drop your CSV file here
                                </p>
                                <p className="text-text-secondary text-sm mb-4">
                                    or click to browse
                                </p>
                                <input
                                    type="file"
                                    accept=".csv"
                                    onChange={handleFileInput}
                                    className="hidden"
                                    id="csv-file-input"
                                />
                                <label
                                    htmlFor="csv-file-input"
                                    className="btn btn-secondary cursor-pointer"
                                >
                                    <FileText className="w-4 h-4" />
                                    Choose File
                                </label>
                            </div>

                            {/* Supported Brokers */}
                            <div className="mt-6 p-4 bg-tertiary rounded-lg">
                                <p className="text-sm text-text-secondary mb-2">
                                    <strong className="text-text-primary">Supported formats:</strong>
                                </p>
                                <p className="text-xs text-text-secondary">
                                    Schwab, Fidelity, TD Ameritrade, E*TRADE, Robinhood, Webull, IBKR, and most other brokers that export transaction history as CSV.
                                </p>
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Parse Results */}
                            <div className="mb-6">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="flex items-center gap-2 text-profit">
                                        <Check className="w-5 h-5" />
                                        <span className="font-medium">{parseResult.totalParsed} transactions found</span>
                                    </div>
                                    {parseResult.totalSkipped > 0 && (
                                        <button
                                            onClick={() => setShowSkipped(!showSkipped)}
                                            className="flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary"
                                        >
                                            {parseResult.totalSkipped} skipped
                                            {showSkipped ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                        </button>
                                    )}
                                </div>

                                {showSkipped && parseResult.skipped?.length > 0 && (
                                    <div className="mb-4 p-3 bg-tertiary rounded text-xs text-text-secondary max-h-32 overflow-y-auto">
                                        {parseResult.skipped.map((s, i) => (
                                            <div key={i} className="mb-1">
                                                {s.reason}: {s.row?.join(', ').slice(0, 100)}...
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Ticker Selection */}
                            <div className="mb-6">
                                <p className="text-sm text-text-secondary mb-3">
                                    Select tickers to import:
                                </p>
                                <div className="space-y-2 max-h-64 overflow-y-auto">
                                    {Object.entries(parseResult.grouped || {}).map(([ticker, transactions]) => (
                                        <div
                                            key={ticker}
                                            onClick={() => toggleTicker(ticker)}
                                            className={`card p-4 cursor-pointer transition-subtle ${selectedTickers[ticker]
                                                ? 'border-action bg-action/5'
                                                : 'opacity-50'
                                                }`}
                                        >
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedTickers[ticker] || false}
                                                        onChange={() => toggleTicker(ticker)}
                                                        className="w-4 h-4"
                                                    />
                                                    <span className="font-semibold text-text-primary">{ticker}</span>
                                                </div>
                                                <span className="text-sm text-text-secondary">
                                                    {transactions.length} transactions
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {transactions.slice(0, 5).map((tx, i) => (
                                                    <span
                                                        key={i}
                                                        className="text-xs px-2 py-1 rounded bg-tertiary text-text-secondary"
                                                    >
                                                        {getTransactionLabel(tx.type)}
                                                    </span>
                                                ))}
                                                {transactions.length > 5 && (
                                                    <span className="text-xs px-2 py-1 text-text-secondary">
                                                        +{transactions.length - 5} more
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Error */}
                            {error && (
                                <div className="mb-4 p-3 bg-loss/10 border border-loss/30 rounded flex items-center gap-2 text-loss text-sm">
                                    <AlertCircle className="w-4 h-4" />
                                    {error}
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex justify-between gap-3">
                                <button
                                    onClick={() => {
                                        setParseResult(null);
                                        setSelectedTickers({});
                                    }}
                                    className="btn btn-secondary"
                                >
                                    Upload Different File
                                </button>
                                <div className="flex gap-3">
                                    <button onClick={onClose} className="btn btn-secondary">
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleImport}
                                        disabled={importing || Object.values(selectedTickers).filter(Boolean).length === 0}
                                        className="btn btn-primary"
                                    >
                                        {importing ? 'Importing...' : `Import ${Object.values(selectedTickers).filter(Boolean).length} Wheels`}
                                    </button>
                                </div>
                            </div>
                        </>
                    )}

                    {error && !parseResult && (
                        <div className="mt-4 p-3 bg-loss/10 border border-loss/30 rounded flex items-center gap-2 text-loss text-sm">
                            <AlertCircle className="w-4 h-4" />
                            {error}
                        </div>
                    )}
                </div>
            </div>
        </div >
    );
}
