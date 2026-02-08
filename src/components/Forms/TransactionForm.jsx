import { useState } from 'react';
import { useWheel, PHASES, TRANSACTION_TYPES } from '../../context/WheelContext';
import { X } from 'lucide-react';

export default function TransactionForm({ wheel, onClose }) {
    const { addTransaction } = useWheel();

    // Determine available transaction types based on current phase
    const getAvailableTypes = () => {
        switch (wheel.phase) {
            case PHASES.SELLING_PUT:
                return [
                    { value: TRANSACTION_TYPES.SELL_PUT, label: 'Sell Put', description: 'Collect premium' },
                    { value: TRANSACTION_TYPES.PUT_EXPIRED, label: 'Put Expired', description: 'Keep premium, repeat' },
                    { value: TRANSACTION_TYPES.ASSIGNED, label: 'Assigned', description: 'Forced to buy shares' },
                    { value: TRANSACTION_TYPES.BUY_STOCK, label: 'Buy Stock', description: 'Voluntarily buy shares' }
                ];
            case PHASES.HOLDING_STOCK:
                return [
                    { value: TRANSACTION_TYPES.SELL_CALL, label: 'Sell Call', description: 'Collect premium' }
                ];
            case PHASES.SELLING_CALL:
                return [
                    { value: TRANSACTION_TYPES.SELL_CALL, label: 'Sell Call', description: 'Collect more premium' },
                    { value: TRANSACTION_TYPES.CALL_EXPIRED, label: 'Call Expired', description: 'Keep premium, repeat' },
                    { value: TRANSACTION_TYPES.SHARES_CALLED_AWAY, label: 'Shares Called Away', description: 'Exit the wheel' }
                ];
            default:
                return [];
        }
    };

    const availableTypes = getAvailableTypes();

    const [formData, setFormData] = useState({
        type: availableTypes[0]?.value || '',
        strikePrice: '',
        premium: '',
        contracts: wheel.contracts,
        date: new Date().toISOString().split('T')[0],
        expirationDate: ''
    });

    const [errors, setErrors] = useState({});

    const requiresPremium = [TRANSACTION_TYPES.SELL_PUT, TRANSACTION_TYPES.SELL_CALL].includes(formData.type);
    const requiresStrike = [TRANSACTION_TYPES.SELL_PUT, TRANSACTION_TYPES.SELL_CALL, TRANSACTION_TYPES.ASSIGNED].includes(formData.type);
    const requiresPrice = formData.type === TRANSACTION_TYPES.BUY_STOCK;

    const validate = () => {
        const newErrors = {};

        if (!formData.type) {
            newErrors.type = 'Required';
        }

        if (requiresStrike && (!formData.strikePrice || parseFloat(formData.strikePrice) <= 0)) {
            newErrors.strikePrice = 'Enter valid strike price';
        }

        if (requiresPrice && (!formData.strikePrice || parseFloat(formData.strikePrice) <= 0)) {
            newErrors.strikePrice = 'Enter valid price';
        }

        if (requiresPremium && (!formData.premium || parseFloat(formData.premium) <= 0)) {
            newErrors.premium = 'Enter valid premium';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!validate()) return;

        const transaction = {
            type: formData.type,
            date: formData.date,
            contracts: parseInt(formData.contracts) || wheel.contracts
        };

        if (requiresStrike || requiresPrice) {
            transaction.strikePrice = parseFloat(formData.strikePrice);
        }

        if (requiresPremium) {
            transaction.premium = parseFloat(formData.premium);
        }

        if (formData.expirationDate) {
            transaction.expirationDate = formData.expirationDate;
        }

        if (requiresPrice) {
            transaction.price = parseFloat(formData.strikePrice);
        }

        addTransaction(wheel.id, transaction);
        onClose();
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: null }));
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b border-border">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-text-primary">
                            Add Transaction - {wheel.ticker}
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
                    {/* Transaction Type */}
                    <div>
                        <label className="block text-sm text-text-secondary mb-2">
                            Transaction Type
                        </label>
                        <div className="grid grid-cols-1 gap-2">
                            {availableTypes.map(type => (
                                <label
                                    key={type.value}
                                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-subtle ${formData.type === type.value
                                            ? 'border-action bg-action/10'
                                            : 'border-border hover:border-text-secondary'
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name="type"
                                        value={type.value}
                                        checked={formData.type === type.value}
                                        onChange={e => handleChange('type', e.target.value)}
                                        className="sr-only"
                                    />
                                    <div className={`w-4 h-4 rounded-full border-2 ${formData.type === type.value
                                            ? 'border-action bg-action'
                                            : 'border-border'
                                        }`}>
                                        {formData.type === type.value && (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <div className="w-1.5 h-1.5 bg-white rounded-full" />
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-text-primary font-medium">{type.label}</p>
                                        <p className="text-xs text-text-secondary">{type.description}</p>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Strike Price / Buy Price */}
                    {(requiresStrike || requiresPrice) && (
                        <div>
                            <label className="block text-sm text-text-secondary mb-2">
                                {requiresPrice ? 'Buy Price' : 'Strike Price'}
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">$</span>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="150.00"
                                    value={formData.strikePrice}
                                    onChange={e => handleChange('strikePrice', e.target.value)}
                                    className={`w-full pl-7 ${errors.strikePrice ? 'border-loss' : ''}`}
                                />
                            </div>
                            {errors.strikePrice && (
                                <p className="text-loss text-xs mt-1">{errors.strikePrice}</p>
                            )}
                        </div>
                    )}

                    {/* Premium */}
                    {requiresPremium && (
                        <div>
                            <label className="block text-sm text-text-secondary mb-2">
                                Premium per Share
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">$</span>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="2.50"
                                    value={formData.premium}
                                    onChange={e => handleChange('premium', e.target.value)}
                                    className={`w-full pl-7 ${errors.premium ? 'border-loss' : ''}`}
                                />
                            </div>
                            {errors.premium && (
                                <p className="text-loss text-xs mt-1">{errors.premium}</p>
                            )}
                            {formData.premium && formData.contracts && (
                                <p className="text-profit text-sm mt-1">
                                    Total: +${(parseFloat(formData.premium) * parseInt(formData.contracts) * 100).toFixed(0)}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Date */}
                    <div>
                        <label className="block text-sm text-text-secondary mb-2">
                            Transaction Date
                        </label>
                        <input
                            type="date"
                            value={formData.date}
                            onChange={e => handleChange('date', e.target.value)}
                            className="w-full"
                        />
                    </div>

                    {/* Expiration Date (optional) */}
                    {requiresPremium && (
                        <div>
                            <label className="block text-sm text-text-secondary mb-2">
                                Expiration Date <span className="text-text-secondary">(optional)</span>
                            </label>
                            <input
                                type="date"
                                value={formData.expirationDate}
                                onChange={e => handleChange('expirationDate', e.target.value)}
                                className="w-full"
                            />
                        </div>
                    )}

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
                            Add Transaction
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
