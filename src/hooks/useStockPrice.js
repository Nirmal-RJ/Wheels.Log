import { useState, useEffect, useCallback } from 'react';
import { getStockQuote } from '../utils/stockApi';

/**
 * Hook to fetch and manage stock price for a symbol
 * @param {string} symbol - Stock ticker symbol
 * @param {number} refreshInterval - Refresh interval in ms (default: 60000)
 */
export function useStockPrice(symbol, refreshInterval = 60000) {
    const [quote, setQuote] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchQuote = useCallback(async () => {
        if (!symbol) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const data = await getStockQuote(symbol);
            setQuote(data);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [symbol]);

    useEffect(() => {
        fetchQuote();

        // Set up refresh interval
        const interval = setInterval(fetchQuote, refreshInterval);

        return () => clearInterval(interval);
    }, [fetchQuote, refreshInterval]);

    return {
        quote,
        loading,
        error,
        refresh: fetchQuote,
        price: quote?.price ?? null,
        change: quote?.change ?? null,
        changePercent: quote?.changePercent ?? null
    };
}

/**
 * Hook to fetch prices for multiple symbols
 * @param {string[]} symbols - Array of ticker symbols
 */
export function useMultipleStockPrices(symbols, refreshInterval = 60000) {
    const [quotes, setQuotes] = useState(new Map());
    const [loading, setLoading] = useState(true);

    const fetchAllQuotes = useCallback(async () => {
        if (!symbols || symbols.length === 0) {
            setLoading(false);
            return;
        }

        setLoading(true);
        const newQuotes = new Map();

        for (const symbol of symbols) {
            try {
                const data = await getStockQuote(symbol);
                if (data) {
                    newQuotes.set(symbol.toUpperCase(), data);
                }
            } catch (err) {
                console.error(`Error fetching ${symbol}:`, err);
            }
        }

        setQuotes(newQuotes);
        setLoading(false);
    }, [symbols.join(',')]); // Dependency on joined symbols

    useEffect(() => {
        fetchAllQuotes();

        const interval = setInterval(fetchAllQuotes, refreshInterval);
        return () => clearInterval(interval);
    }, [fetchAllQuotes, refreshInterval]);

    return {
        quotes,
        loading,
        getPrice: (symbol) => quotes.get(symbol.toUpperCase())?.price ?? null,
        getQuote: (symbol) => quotes.get(symbol.toUpperCase()) ?? null
    };
}
