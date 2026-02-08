import { PHASES } from '../../context/WheelContext';

export default function PhaseIndicator({ currentPhase }) {
    const phases = [
        { id: PHASES.SELLING_PUT, label: 'Sell Put', short: 'PUT', color: 'profit' },
        { id: PHASES.HOLDING_STOCK, label: 'Hold Stock', short: 'HOLD', color: 'neutral' },
        { id: PHASES.SELLING_CALL, label: 'Sell Call', short: 'CALL', color: 'action' }
    ];

    const getPhaseIndex = (phase) => {
        if (phase === PHASES.COMPLETED) return 3;
        return phases.findIndex(p => p.id === phase);
    };

    const currentIndex = getPhaseIndex(currentPhase);
    const isCompleted = currentPhase === PHASES.COMPLETED;

    return (
        <div className="relative">
            {/* SVG Circle */}
            <svg viewBox="0 0 200 200" className="w-48 h-48 mx-auto">
                {/* Background circle */}
                <circle
                    cx="100"
                    cy="100"
                    r="80"
                    fill="none"
                    stroke="var(--border)"
                    strokeWidth="8"
                />

                {/* Phase segments */}
                {phases.map((phase, index) => {
                    const isActive = index === currentIndex;
                    const isPast = index < currentIndex || isCompleted;
                    const startAngle = -90 + (index * 120);
                    const endAngle = startAngle + 115;

                    // Calculate arc path
                    const startRad = (startAngle * Math.PI) / 180;
                    const endRad = (endAngle * Math.PI) / 180;
                    const x1 = 100 + 80 * Math.cos(startRad);
                    const y1 = 100 + 80 * Math.sin(startRad);
                    const x2 = 100 + 80 * Math.cos(endRad);
                    const y2 = 100 + 80 * Math.sin(endRad);

                    const getColor = () => {
                        if (isActive) {
                            switch (phase.color) {
                                case 'profit': return 'var(--profit-green)';
                                case 'neutral': return 'var(--neutral-amber)';
                                case 'action': return 'var(--action-blue)';
                            }
                        }
                        if (isPast) return 'var(--text-secondary)';
                        return 'var(--border)';
                    };

                    return (
                        <path
                            key={phase.id}
                            d={`M ${x1} ${y1} A 80 80 0 0 1 ${x2} ${y2}`}
                            fill="none"
                            stroke={getColor()}
                            strokeWidth={isActive ? "10" : "8"}
                            strokeLinecap="round"
                        />
                    );
                })}

                {/* Center text */}
                <text
                    x="100"
                    y="95"
                    textAnchor="middle"
                    className="text-2xl font-semibold"
                    fill="var(--text-primary)"
                >
                    {isCompleted ? '✓' : phases[currentIndex]?.short || 'PUT'}
                </text>
                <text
                    x="100"
                    y="115"
                    textAnchor="middle"
                    className="text-xs"
                    fill="var(--text-secondary)"
                >
                    {isCompleted ? 'Complete' : phases[currentIndex]?.label}
                </text>
            </svg>

            {/* Phase labels */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2">
                <span className={`text-xs font-medium ${currentIndex === 0 ? 'text-profit' : 'text-text-secondary'
                    }`}>
                    Put
                </span>
            </div>
            <div className="absolute bottom-4 left-2">
                <span className={`text-xs font-medium ${currentIndex === 2 ? 'text-action' : 'text-text-secondary'
                    }`}>
                    Call
                </span>
            </div>
            <div className="absolute bottom-4 right-2">
                <span className={`text-xs font-medium ${currentIndex === 1 ? 'text-neutral' : 'text-text-secondary'
                    }`}>
                    Hold
                </span>
            </div>
        </div>
    );
}
