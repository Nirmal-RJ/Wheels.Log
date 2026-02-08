import { useState } from 'react';
import { useWheel } from '../../context/WheelContext';
import { X } from 'lucide-react';

export default function NewWheelForm({ onClose }) {
    const { createWheel } = useWheel();

    const [formData, setFormData] = useState({
        ticker: '',
        contracts: 1,
        sharesPerContract: 100
    });

    const [errors, setErrors] = useState({});

    const validate = () => {
        const newErrors = {};

        if (!formData.ticker.trim()) {
            newErrors.ticker = 'Enter a ticker symbol';
        } else if (!/^[A-Za-z]{1,5}$/.test(formData.ticker.trim())) {
            newErrors.ticker = 'Invalid ticker (1-5 letters)';
        }

        if (!formData.contracts || parseInt(formData.contracts) < 1) {
            newErrors.contracts = 'Enter at least 1 contract';
        }

        if (!formData.sharesPerContract || parseInt(formData.sharesPerContract) < 1) {
            newErrors.sharesPerContract = 'Enter shares per contract';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!validate()) return;

        createWheel(formData.ticker.trim(), parseInt(formData.contracts), parseInt(formData.sharesPerContract));
        onClose();
    };

    const popularTickers = ['AAPL', 'AMD', 'NVDA', 'TSLA', 'SPY', 'QQQ', 'MSFT', 'GOOGL'];

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b border-border">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-text-primary">
                            Start New Wheel
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-1 hover:bg-tertiary rounded"
                        >
                            <X className="w-5 h-5 text-text-secondary" />
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Ticker */}
                    <div>
                        <label className="block text-sm text-text-secondary mb-2">
                            Ticker Symbol
                        </label>
                        <input
                            type="text"
                            placeholder="AAPL"
                            value={formData.ticker}
                            onChange={e => {
                                setFormData(prev => ({ ...prev, ticker: e.target.value.toUpperCase() }));
                                if (errors.ticker) setErrors(prev => ({ ...prev, ticker: null }));
                            }}
                            className={`w-full text-lg font-semibold ${errors.ticker ? 'border-loss' : ''}`}
                            maxLength={5}
                            autoFocus
                        />
                        {errors.ticker && (
                            <p className="text-loss text-xs mt-1">{errors.ticker}</p>
                        )}

                        {/* Popular tickers */}
                        <div className="flex flex-wrap gap-2 mt-3">
                            {popularTickers.map(ticker => (
                                <button
                                    key={ticker}
                                    type="button"
                                    onClick={() => setFormData(prev => ({ ...prev, ticker }))}
                                    className={`px-3 py-1 text-sm rounded border transition-subtle ${formData.ticker === ticker
                                        ? 'border-action bg-action/10 text-action'
                                        : 'border-border text-text-secondary hover:border-text-secondary'
                                        }`}
                                >
                                    {ticker}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Contracts */}
                    <div>
                        <label className="block text-sm text-text-secondary mb-2">
                            Number of Contracts
                        </label>
                        <input
                            type="number"
                            min="1"
                            value={formData.contracts}
                            onChange={e => {
                                setFormData(prev => ({ ...prev, contracts: e.target.value }));
                                if (errors.contracts) setErrors(prev => ({ ...prev, contracts: null }));
                            }}
                            className={`w-full ${errors.contracts ? 'border-loss' : ''}`}
                        />
                        {errors.contracts && (
                            <p className="text-loss text-xs mt-1">{errors.contracts}</p>
                        )}
                    </div>

                    {/* Shares Per Contract */}
                    <div>
                        <label className="block text-sm text-text-secondary mb-2">
                            Shares Per Contract
                        </label>
                        <div className="flex gap-2 mb-2">
                            <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, sharesPerContract: 100 }))}
                                className={`flex-1 px-3 py-2 text-sm rounded border transition-subtle ${formData.sharesPerContract === 100
                                        ? 'border-action bg-action/10 text-action'
                                        : 'border-border text-text-secondary hover:border-text-secondary'
                                    }`}
                            >
                                100 <span className="text-xs opacity-70">(Standard)</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, sharesPerContract: 10 }))}
                                className={`flex-1 px-3 py-2 text-sm rounded border transition-subtle ${formData.sharesPerContract === 10
                                        ? 'border-action bg-action/10 text-action'
                                        : 'border-border text-text-secondary hover:border-text-secondary'
                                    }`}
                            >
                                10 <span className="text-xs opacity-70">(Mini)</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, sharesPerContract: '' }))}
                                className={`flex-1 px-3 py-2 text-sm rounded border transition-subtle ${formData.sharesPerContract !== 100 && formData.sharesPerContract !== 10
                                        ? 'border-action bg-action/10 text-action'
                                        : 'border-border text-text-secondary hover:border-text-secondary'
                                    }`}
                            >
                                Custom
                            </button>
                        </div>
                        {formData.sharesPerContract !== 100 && formData.sharesPerContract !== 10 && (
                            <input
                                type="number"
                                min="1"
                                placeholder="Enter shares per contract"
                                value={formData.sharesPerContract}
                                onChange={e => {
                                    setFormData(prev => ({ ...prev, sharesPerContract: e.target.value }));
                                    if (errors.sharesPerContract) setErrors(prev => ({ ...prev, sharesPerContract: null }));
                                }}
                                className={`w-full ${errors.sharesPerContract ? 'border-loss' : ''}`}
                            />
                        )}
                        {errors.sharesPerContract && (
                            <p className="text-loss text-xs mt-1">{errors.sharesPerContract}</p>
                        )}
                        <p className="text-text-secondary text-xs mt-2">
                            {formData.contracts} contract{parseInt(formData.contracts) !== 1 ? 's' : ''} × {formData.sharesPerContract || '?'} = <span className="text-text-primary font-medium">{parseInt(formData.contracts || 0) * parseInt(formData.sharesPerContract || 0)} shares</span>
                        </p>
                    </div>

                    {/* Info */}
                    <div className="card bg-tertiary p-4 text-sm">
                        <p className="text-text-secondary">
                            You'll start in <span className="text-profit font-medium">Selling Puts</span> phase.
                            Add your first put sale to begin tracking.
                        </p>
                    </div>

                    {/* Submit */}
                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn btn-secondary"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                        >
                            Create Wheel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
