import { PHASES, PHASE_INFO, calculateCostBasis, calculateTotalPremium } from '../../context/WheelContext';
import { useStockPrice } from '../../hooks/useStockPrice';
import { TrendingUp, TrendingDown, Loader2 } from 'lucide-react';

export default function WheelCard({ wheel, isActive, onClick }) {
    const phaseInfo = PHASE_INFO[wheel.phase];
    const costBasis = calculateCostBasis(wheel);
    const totalPremium = calculateTotalPremium(wheel);

    // Fetch live stock price
    const { price, change, changePercent, loading } = useStockPrice(wheel.ticker);

    // Calculate P&L if we have both price and cost basis
    const sharesPerContract = wheel.sharesPerContract || 100;
    const hasPosition = wheel.phase === PHASES.HOLDING_STOCK || wheel.phase === PHASES.SELLING_CALL;
    const pnl = (price && costBasis && hasPosition)
        ? (price - costBasis) * wheel.contracts * sharesPerContract
        : null;
    const pnlPercent = (price && costBasis && hasPosition)
        ? ((price - costBasis) / costBasis) * 100
        : null;

    const getPhaseColorClass = (phase) => {
        switch (phase) {
            case PHASES.SELLING_PUT:
                return 'bg-profit/20 text-profit border-profit/30';
            case PHASES.HOLDING_STOCK:
                return 'bg-neutral/20 text-neutral border-neutral/30';
            case PHASES.SELLING_CALL:
                return 'bg-action/20 text-action border-action/30';
            case PHASES.COMPLETED:
                return 'bg-profit/20 text-profit border-profit/30';
            default:
                return 'bg-border text-text-secondary';
        }
    };

    return (
        <div
            onClick={onClick}
            className={`card p-4 cursor-pointer transition-subtle ${isActive ? 'border-action bg-tertiary' : 'card-hover'
                }`}
        >
            {/* Header with ticker and live price */}
            <div className="flex items-start justify-between mb-3">
                <div>
                    <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-text-primary tabular-nums">
                            {wheel.ticker}
                        </h3>
                        {loading ? (
                            <Loader2 className="w-3 h-3 text-text-secondary animate-spin" />
                        ) : price ? (
                            <span className="text-sm text-text-secondary tabular-nums">
                                ${price.toFixed(2)}
                            </span>
                        ) : null}
                    </div>
                    {/* Live price change */}
                    {!loading && change !== null && (
                        <div className={`flex items-center gap-1 text-xs ${change >= 0 ? 'text-profit' : 'text-loss'}`}>
                            {change >= 0 ? (
                                <TrendingUp className="w-3 h-3" />
                            ) : (
                                <TrendingDown className="w-3 h-3" />
                            )}
                            <span className="tabular-nums">
                                {change >= 0 ? '+' : ''}{change.toFixed(2)} ({changePercent >= 0 ? '+' : ''}{changePercent.toFixed(2)}%)
                            </span>
                        </div>
                    )}
                    <p className="text-xs text-text-secondary mt-1">
                        {wheel.contracts} contract{wheel.contracts > 1 ? 's' : ''}
                    </p>
                </div>

                <span className={`text-xs px-2 py-1 rounded border ${getPhaseColorClass(wheel.phase)}`}>
                    {phaseInfo.label}
                </span>
            </div>

            {/* Stats row */}
            <div className="flex items-end justify-between">
                <div>
                    <p className="text-xs text-text-secondary mb-1">Cost Basis</p>
                    <p className={`text-xl font-semibold tabular-nums ${costBasis !== null ? 'text-text-primary' : 'text-text-secondary'
                        }`}>
                        {costBasis !== null ? `$${costBasis.toFixed(2)}` : '—'}
                    </p>
                </div>

                <div className="text-right">
                    {/* Show P&L if holding shares, otherwise show premium */}
                    {hasPosition && pnl !== null ? (
                        <>
                            <p className="text-xs text-text-secondary mb-1">Unrealized P&L</p>
                            <p className={`text-lg font-medium tabular-nums ${pnl >= 0 ? 'text-profit' : 'text-loss'}`}>
                                {pnl >= 0 ? '+' : ''}{pnl.toFixed(0)}
                                <span className="text-xs ml-1">
                                    ({pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(1)}%)
                                </span>
                            </p>
                        </>
                    ) : (
                        <>
                            <p className="text-xs text-text-secondary mb-1">Premium</p>
                            <p className="text-lg font-medium text-profit tabular-nums">
                                +${totalPremium.toFixed(0)}
                            </p>
                        </>
                    )}
                </div>
            </div>

            {/* Mini progress indicator */}
            <div className="flex items-center gap-1 mt-4">
                <div className={`h-1 flex-1 rounded ${wheel.phase === PHASES.SELLING_PUT || wheel.phase === PHASES.HOLDING_STOCK ||
                    wheel.phase === PHASES.SELLING_CALL || wheel.phase === PHASES.COMPLETED
                    ? 'bg-profit' : 'bg-border'
                    }`} />
                <div className={`h-1 flex-1 rounded ${wheel.phase === PHASES.HOLDING_STOCK || wheel.phase === PHASES.SELLING_CALL ||
                    wheel.phase === PHASES.COMPLETED
                    ? 'bg-neutral' : 'bg-border'
                    }`} />
                <div className={`h-1 flex-1 rounded ${wheel.phase === PHASES.SELLING_CALL || wheel.phase === PHASES.COMPLETED
                    ? 'bg-action' : 'bg-border'
                    }`} />
            </div>
        </div>
    );
}
