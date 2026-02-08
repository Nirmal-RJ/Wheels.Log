import { useState } from 'react';
import { useWheel, PHASES, PHASE_INFO } from '../../context/WheelContext';
import WheelCard from './WheelCard';
import PhaseIndicator from './PhaseIndicator';
import TransactionForm from '../Forms/TransactionForm';
import NewWheelForm from '../Forms/NewWheelForm';
import CSVImportForm from '../Forms/CSVImportForm';
import WheelDetail from './WheelDetail';
import { Plus, TrendingUp, Home, Upload } from 'lucide-react';

export default function Dashboard({ onShowLanding }) {
    const { wheels, activeWheel, setActiveWheel } = useWheel();
    const [showNewWheelForm, setShowNewWheelForm] = useState(false);
    const [showTransactionForm, setShowTransactionForm] = useState(false);
    const [showCSVImport, setShowCSVImport] = useState(false);

    const activeWheels = wheels.filter(w => w.phase !== PHASES.COMPLETED);
    const completedWheels = wheels.filter(w => w.phase === PHASES.COMPLETED);

    return (
        <div className="min-h-screen bg-primary">
            {/* Header */}
            <header className="border-b border-border bg-secondary sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={onShowLanding}
                            className="w-10 h-10 rounded-lg bg-action flex items-center justify-center hover:bg-action/80 transition-colors"
                            title="Back to Home"
                        >
                            <TrendingUp className="w-5 h-5 text-white" />
                        </button>
                        <div>
                            <h1 className="text-xl font-semibold text-text-primary">Wheel.Log</h1>
                            <p className="text-sm text-text-secondary">The Wheel Strategy Tracker</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={onShowLanding}
                            className="btn btn-secondary text-sm"
                            title="Home"
                        >
                            <Home className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setShowCSVImport(true)}
                            className="btn btn-secondary relative"
                            title="Import CSV"
                        >
                            <Upload className="w-4 h-4" />
                            Import
                            <span className="absolute -top-2 -right-2 bg-action text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                                BETA
                            </span>
                        </button>
                        <button
                            onClick={() => setShowNewWheelForm(true)}
                            className="btn btn-primary"
                        >
                            <Plus className="w-4 h-4" />
                            New Wheel
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 py-6">
                {wheels.length === 0 ? (
                    <EmptyState onCreateWheel={() => setShowNewWheelForm(true)} />
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Left Column - Wheel List */}
                        <div className="lg:col-span-1 space-y-4">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-medium text-text-primary">
                                    Active Wheels ({activeWheels.length})
                                </h2>
                            </div>

                            {activeWheels.length === 0 && (
                                <div className="card p-6 text-center">
                                    <p className="text-text-secondary text-sm">No active wheels</p>
                                    <button
                                        onClick={() => setShowNewWheelForm(true)}
                                        className="btn btn-secondary mt-3 text-sm"
                                    >
                                        <Plus className="w-4 h-4" />
                                        Start a wheel
                                    </button>
                                </div>
                            )}

                            {activeWheels.map(wheel => (
                                <WheelCard
                                    key={wheel.id}
                                    wheel={wheel}
                                    isActive={activeWheel?.id === wheel.id}
                                    onClick={() => setActiveWheel(wheel.id)}
                                />
                            ))}

                            {completedWheels.length > 0 && (
                                <>
                                    <h2 className="text-lg font-medium text-text-primary mt-8 mb-4">
                                        Completed ({completedWheels.length})
                                    </h2>
                                    {completedWheels.map(wheel => (
                                        <WheelCard
                                            key={wheel.id}
                                            wheel={wheel}
                                            isActive={activeWheel?.id === wheel.id}
                                            onClick={() => setActiveWheel(wheel.id)}
                                        />
                                    ))}
                                </>
                            )}
                        </div>

                        {/* Right Column - Detail View */}
                        <div className="lg:col-span-2">
                            {activeWheel ? (
                                <WheelDetail
                                    wheel={activeWheel}
                                    onAddTransaction={() => setShowTransactionForm(true)}
                                />
                            ) : (
                                <div className="card p-12 text-center">
                                    <p className="text-text-secondary">
                                        Select a wheel to view details
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>

            {/* Modals */}
            {showNewWheelForm && (
                <NewWheelForm onClose={() => setShowNewWheelForm(false)} />
            )}

            {showTransactionForm && activeWheel && (
                <TransactionForm
                    wheel={activeWheel}
                    onClose={() => setShowTransactionForm(false)}
                />
            )}

            {showCSVImport && (
                <CSVImportForm onClose={() => setShowCSVImport(false)} />
            )}
        </div>
    );
}

function EmptyState({ onCreateWheel }) {
    return (
        <div className="empty-state max-w-lg mx-auto py-20">
            <div className="w-20 h-20 rounded-full bg-secondary border border-border mx-auto mb-6 flex items-center justify-center">
                <TrendingUp className="w-10 h-10 text-text-secondary" />
            </div>
            <h2 className="text-2xl font-semibold text-text-primary mb-3">
                Start Your First Wheel
            </h2>
            <p className="text-text-secondary mb-8 leading-relaxed">
                Track your Wheel strategy positions, calculate your true cost basis,
                and visualize your break-even price over time.
            </p>

            <div className="card p-6 text-left mb-8">
                <h3 className="font-medium text-text-primary mb-4">How The Wheel Works:</h3>
                <div className="space-y-3">
                    <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-profit text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5">1</div>
                        <div>
                            <p className="text-text-primary text-sm font-medium">Sell Cash-Secured Put</p>
                            <p className="text-text-secondary text-sm">Collect premium while waiting to buy</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-neutral text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5">2</div>
                        <div>
                            <p className="text-text-primary text-sm font-medium">Get Assigned</p>
                            <p className="text-text-secondary text-sm">Buy shares at strike price</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-action text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5">3</div>
                        <div>
                            <p className="text-text-primary text-sm font-medium">Sell Covered Calls</p>
                            <p className="text-text-secondary text-sm">Collect more premium until shares are called away</p>
                        </div>
                    </div>
                </div>
            </div>

            <button
                onClick={onCreateWheel}
                className="btn btn-primary text-base px-6 py-3"
            >
                <Plus className="w-5 h-5" />
                Start Your First Wheel
            </button>
        </div>
    );
}
