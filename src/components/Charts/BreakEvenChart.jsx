import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { calculateCostBasis, TRANSACTION_TYPES } from '../../context/WheelContext';
import { useStockPrice } from '../../hooks/useStockPrice';

export default function BreakEvenChart({ wheel }) {
    // Fetch live stock price
    const { price } = useStockPrice(wheel.ticker);

    const chartData = useMemo(() => {
        if (!wheel.transactions.length) return [];

        // Build cost basis history
        let runningPremium = 0;
        const data = [];

        // Sort transactions by date
        const sortedTx = [...wheel.transactions].sort(
            (a, b) => new Date(a.date) - new Date(b.date)
        );

        sortedTx.forEach(tx => {
            if ([TRANSACTION_TYPES.SELL_PUT, TRANSACTION_TYPES.SELL_CALL].includes(tx.type)) {
                runningPremium += tx.premium * tx.contracts * 100;
            }

            // Calculate cost basis at this point
            let costBasis = null;
            if (wheel.assignmentPrice) {
                const assignmentCost = wheel.assignmentPrice * 100 * wheel.contracts;
                costBasis = (assignmentCost - runningPremium) / (100 * wheel.contracts);
            } else {
                // Before assignment - show potential cost basis
                const putTx = sortedTx.filter(t => t.type === TRANSACTION_TYPES.SELL_PUT);
                if (putTx.length > 0) {
                    const lowestStrike = Math.min(...putTx.map(t => t.strikePrice));
                    costBasis = lowestStrike - (runningPremium / 100);
                }
            }

            if (costBasis !== null) {
                data.push({
                    date: new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                    costBasis: parseFloat(costBasis.toFixed(2)),
                    premium: runningPremium
                });
            }
        });

        return data;
    }, [wheel]);

    if (chartData.length === 0) {
        return (
            <div className="flex items-center justify-center h-48 text-text-secondary text-sm">
                Add transactions to see chart
            </div>
        );
    }

    const maxCostBasis = Math.max(...chartData.map(d => d.costBasis));
    const minCostBasis = Math.min(...chartData.map(d => d.costBasis));

    // Include current price in domain calculation if available
    const allValues = [...chartData.map(d => d.costBasis)];
    if (price) allValues.push(price);

    const yDomain = [
        Math.floor(Math.min(...allValues) * 0.95),
        Math.ceil(Math.max(...allValues) * 1.05)
    ];

    return (
        <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                    <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--border)"
                        vertical={false}
                    />
                    <XAxis
                        dataKey="date"
                        tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                        axisLine={{ stroke: 'var(--border)' }}
                        tickLine={false}
                    />
                    <YAxis
                        domain={yDomain}
                        tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(value) => `$${value}`}
                        width={50}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'var(--bg-secondary)',
                            border: '1px solid var(--border)',
                            borderRadius: '6px',
                            fontSize: '12px'
                        }}
                        formatter={(value, name) => {
                            if (name === 'costBasis') return [`$${value}`, 'Cost Basis'];
                            return [value, name];
                        }}
                    />

                    {/* Current Stock Price Line */}
                    {price && (
                        <ReferenceLine
                            y={price}
                            stroke="var(--text-secondary)"
                            strokeDasharray="3 3"
                            label={{
                                value: `$${price.toFixed(0)}`,
                                fill: 'var(--text-secondary)',
                                fontSize: 10,
                                position: 'right'
                            }}
                        />
                    )}

                    {/* Zero line (the goal!) */}
                    <ReferenceLine
                        y={0}
                        stroke="var(--profit-green)"
                        strokeDasharray="5 5"
                        label={{
                            value: 'FREE',
                            fill: 'var(--profit-green)',
                            fontSize: 10,
                            position: 'right'
                        }}
                    />

                    {/* Cost Basis Line */}
                    <Line
                        type="monotone"
                        dataKey="costBasis"
                        stroke="var(--action-blue)"
                        strokeWidth={2}
                        dot={{ fill: 'var(--action-blue)', r: 4 }}
                        activeDot={{ r: 6 }}
                    />
                </LineChart>
            </ResponsiveContainer>

            {/* Legend */}
            <div className="flex items-center justify-center gap-4 mt-3 text-xs flex-wrap">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-0.5 bg-action rounded" />
                    <span className="text-text-secondary">Cost Basis</span>
                </div>
                {price && (
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-0.5 bg-text-secondary rounded" style={{ opacity: 0.5 }} />
                        <span className="text-text-secondary">Current: ${price.toFixed(2)}</span>
                    </div>
                )}
                <div className="flex items-center gap-2">
                    <div className="w-3 h-0.5 bg-profit rounded" />
                    <span className="text-text-secondary">Goal: $0</span>
                </div>
            </div>
        </div>
    );
}
