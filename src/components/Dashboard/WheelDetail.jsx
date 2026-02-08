import { useState } from 'react';
import { useWheel, PHASES, PHASE_INFO, calculateCostBasis, calculateTotalPremium, TRANSACTION_TYPES } from '../../context/WheelContext';
import { useStockPrice } from '../../hooks/useStockPrice';
import PhaseIndicator from './PhaseIndicator';
import BreakEvenChart from '../Charts/BreakEvenChart';
import { Plus, Trash2, RotateCcw, TrendingDown, TrendingUp, DollarSign, Calendar, Activity, RefreshCw } from 'lucide-react';

export default function WheelDetail({ wheel, onAddTransaction }) {
    const { deleteWheel, restartWheel } = useWheel();
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    // Fetch live stock price
    const { price, change, changePercent, loading, refresh } = useStockPrice(wheel.ticker);

    const costBasis = calculateCostBasis(wheel);
    const totalPremium = calculateTotalPremium(wheel);
    const phaseInfo = PHASE_INFO[wheel.phase];
    const isCompleted = wheel.phase === PHASES.COMPLETED;

    // Calculate P&L
    const sharesPerContract = wheel.sharesPerContract || 100;
    const hasPosition = wheel.phase === PHASES.HOLDING_STOCK || wheel.phase === PHASES.SELLING_CALL;
    const pnl = (price && costBasis && hasPosition)
        ? (price - costBasis) * wheel.contracts * sharesPerContract
        : null;
    const pnlPercent = (price && costBasis && hasPosition)
        ? ((price - costBasis) / costBasis) * 100
        : null;

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: '2-digit'
        });
    };

    const getTransactionLabel = (type) => {
        switch (type) {
            case TRANSACTION_TYPES.SELL_PUT: return 'Sold Put';
            case TRANSACTION_TYPES.PUT_EXPIRED: return 'Put Expired';
            case TRANSACTION_TYPES.ASSIGNED: return 'Assigned';
            case TRANSACTION_TYPES.BUY_STOCK: return 'Bought Stock';
            case TRANSACTION_TYPES.SELL_CALL: return 'Sold Call';
            case TRANSACTION_TYPES.CALL_EXPIRED: return 'Call Expired';
            case TRANSACTION_TYPES.SHARES_CALLED_AWAY: return 'Called Away';
            default: return type;
        }
    };

    const getTransactionColor = (type) => {
        if ([TRANSACTION_TYPES.SELL_PUT, TRANSACTION_TYPES.SELL_CALL, TRANSACTION_TYPES.PUT_EXPIRED, TRANSACTION_TYPES.CALL_EXPIRED].includes(type)) {
            return 'text-profit';
        }
        if ([TRANSACTION_TYPES.ASSIGNED, TRANSACTION_TYPES.BUY_STOCK].includes(type)) {
            return 'text-neutral';
        }
        if (type === TRANSACTION_TYPES.SHARES_CALLED_AWAY) {
            return 'text-action';
        }
        return 'text-text-primary';
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="card p-6">
                <div className="flex items-start justify-between mb-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h2 className="text-2xl font-bold text-text-primary">{wheel.ticker}</h2>
                            <span className={`text-sm px-3 py-1 rounded-full border ${wheel.phase === PHASES.SELLING_PUT ? 'bg-profit/20 text-profit border-profit/30' :
                                wheel.phase === PHASES.HOLDING_STOCK ? 'bg-neutral/20 text-neutral border-neutral/30' :
                                    wheel.phase === PHASES.SELLING_CALL ? 'bg-action/20 text-action border-action/30' :
                                        'bg-profit/20 text-profit border-profit/30'
                                }`}>
                                {phaseInfo.label}
                            </span>
                        </div>
                        <p className="text-sm text-text-secondary">{phaseInfo.description}</p>
                    </div>

                    <div className="flex items-center gap-2">
                        {isCompleted && (
                            <button
                                onClick={() => restartWheel(wheel.id)}
                                className="btn btn-secondary text-sm"
                            >
                                <RotateCcw className="w-4 h-4" />
                                Restart
                            </button>
                        )}
                        <button
                            onClick={() => setShowDeleteConfirm(true)}
                            className="btn btn-secondary text-sm text-loss hover:bg-loss/20"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Live Stock Price */}
                    <div className="card bg-tertiary p-4">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <Activity className="w-4 h-4 text-action" />
                                <span className="text-xs text-text-secondary uppercase tracking-wide">Live Price</span>
                            </div>
                            <button
                                onClick={(e) => { e.stopPropagation(); refresh(); }}
                                className="p-1 hover:bg-border rounded"
                                title="Refresh price"
                            >
                                <RefreshCw className={`w-3 h-3 text-text-secondary ${loading ? 'animate-spin' : ''}`} />
                            </button>
                        </div>
                        <p className="text-3xl font-bold tabular-nums text-text-primary">
                            {price ? `$${price.toFixed(2)}` : loading ? '...' : '—'}
                        </p>
                        {change !== null && (
                            <p className={`text-xs mt-1 flex items-center gap-1 ${change >= 0 ? 'text-profit' : 'text-loss'}`}>
                                {change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                {change >= 0 ? '+' : ''}{change.toFixed(2)} ({changePercent >= 0 ? '+' : ''}{changePercent.toFixed(2)}%)
                            </p>
                        )}
                    </div>

                    {/* Cost Basis - THE MAGIC NUMBER */}
                    <div className="card bg-tertiary p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <TrendingDown className="w-4 h-4 text-text-secondary" />
                            <span className="text-xs text-text-secondary uppercase tracking-wide">Cost Basis</span>
                        </div>
                        <p className={`text-3xl font-bold tabular-nums ${costBasis !== null ? 'text-text-primary' : 'text-text-secondary'}`}>
                            {costBasis !== null ? `$${costBasis.toFixed(2)}` : '—'}
                        </p>
                        <p className="text-xs text-text-secondary mt-1">Your true break-even</p>
                    </div>

                    {/* Total Premium / Unrealized P&L */}
                    <div className="card bg-tertiary p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <DollarSign className={`w-4 h-4 ${hasPosition && pnl !== null ? (pnl >= 0 ? 'text-profit' : 'text-loss') : 'text-profit'}`} />
                            <span className="text-xs text-text-secondary uppercase tracking-wide">
                                {hasPosition && pnl !== null ? 'Unrealized P&L' : 'Premium Collected'}
                            </span>
                        </div>
                        {hasPosition && pnl !== null ? (
                            <>
                                <p className={`text-3xl font-bold tabular-nums ${pnl >= 0 ? 'text-profit' : 'text-loss'}`}>
                                    {pnl >= 0 ? '+' : ''}{pnl.toFixed(0)}
                                </p>
                                <p className={`text-xs mt-1 ${pnlPercent >= 0 ? 'text-profit' : 'text-loss'}`}>
                                    {pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}% on position
                                </p>
                            </>
                        ) : (
                            <>
                                <p className="text-3xl font-bold tabular-nums text-profit">
                                    +${totalPremium.toFixed(0)}
                                </p>
                                <p className="text-xs text-text-secondary mt-1">
                                    {wheel.transactions.filter(t =>
                                        [TRANSACTION_TYPES.SELL_PUT, TRANSACTION_TYPES.SELL_CALL].includes(t.type)
                                    ).length} transactions
                                </p>
                            </>
                        )}
                    </div>

                    {/* Contracts */}
                    <div className="card bg-tertiary p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Calendar className="w-4 h-4 text-text-secondary" />
                            <span className="text-xs text-text-secondary uppercase tracking-wide">Position</span>
                        </div>
                        <p className="text-3xl font-bold tabular-nums text-text-primary">
                            {wheel.contracts}
                        </p>
                        <p className="text-xs text-text-secondary mt-1">
                            {wheel.contracts * (wheel.sharesPerContract || 100)} shares
                        </p>
                    </div>
                </div>
            </div>

            {/* Phase Indicator & Chart */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Phase Wheel */}
                <div className="card p-6">
                    <h3 className="text-sm font-medium text-text-secondary mb-4 uppercase tracking-wide">
                        Wheel Progress
                    </h3>
                    <PhaseIndicator currentPhase={wheel.phase} />
                </div>

                {/* Break-Even Chart */}
                <div className="card p-6">
                    <h3 className="text-sm font-medium text-text-secondary mb-4 uppercase tracking-wide">
                        Cost Basis History
                    </h3>
                    <BreakEvenChart wheel={wheel} />
                </div>
            </div>

            {/* Transaction History */}
            <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium text-text-secondary uppercase tracking-wide">
                        Transaction History
                    </h3>
                    {!isCompleted && (
                        <button
                            onClick={onAddTransaction}
                            className="btn btn-primary text-sm"
                        >
                            <Plus className="w-4 h-4" />
                            Add Transaction
                        </button>
                    )}
                </div>

                {wheel.transactions.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-text-secondary text-sm mb-4">No transactions yet</p>
                        <button
                            onClick={onAddTransaction}
                            className="btn btn-secondary text-sm"
                        >
                            <Plus className="w-4 h-4" />
                            Add your first transaction
                        </button>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {wheel.transactions.slice().reverse().map((tx, idx) => (
                            <div
                                key={tx.id}
                                className="flex items-center justify-between py-3 border-b border-border last:border-0"
                            >
                                <div className="flex items-center gap-4">
                                    <span className="text-xs text-text-secondary w-20">
                                        {formatDate(tx.date)}
                                    </span>
                                    <span className={`font-medium ${getTransactionColor(tx.type)}`}>
                                        {getTransactionLabel(tx.type)}
                                    </span>
                                    {tx.strikePrice && (
                                        <span className="text-text-secondary text-sm">
                                            @ ${tx.strikePrice}
                                        </span>
                                    )}
                                </div>
                                <div className="text-right">
                                    {tx.premium ? (
                                        <span className="text-profit font-medium tabular-nums">
                                            +${(tx.premium * tx.contracts * 100).toFixed(0)}
                                        </span>
                                    ) : tx.type === TRANSACTION_TYPES.ASSIGNED || tx.type === TRANSACTION_TYPES.BUY_STOCK ? (
                                        <span className="text-loss font-medium tabular-nums">
                                            -${(tx.strikePrice * tx.contracts * 100).toFixed(0)}
                                        </span>
                                    ) : null}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
                    <div className="modal-content p-6" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-semibold text-text-primary mb-2">
                            Delete {wheel.ticker} Wheel?
                        </h3>
                        <p className="text-text-secondary text-sm mb-6">
                            This will permanently delete this wheel and all its transactions.
                        </p>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                className="btn btn-secondary"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    deleteWheel(wheel.id);
                                    setShowDeleteConfirm(false);
                                }}
                                className="btn btn-danger"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
