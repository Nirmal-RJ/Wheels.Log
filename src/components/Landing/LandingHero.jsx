import { TrendingUp, TrendingDown, DollarSign, Target, Shield, Zap } from 'lucide-react';

export default function LandingHero({ onGetStarted, onTryDemo }) {
    return (
        <div className="min-h-screen bg-primary flex flex-col">
            {/* Header */}
            <header className="border-b border-border bg-secondary">
                <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-action flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold text-text-primary">Wheel.Log</h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button onClick={onTryDemo} className="btn btn-secondary text-sm">
                            Try Demo
                        </button>
                        <button onClick={onGetStarted} className="btn btn-primary text-sm">
                            Get Started
                        </button>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <main className="flex-1 flex items-center">
                <div className="max-w-6xl mx-auto px-4 py-16">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        {/* Left - Copy */}
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-action/10 border border-action/30 text-action text-sm mb-6">
                                <Zap className="w-4 h-4" />
                                Alpha v0.1 • Testing for r/thetagang
                            </div>

                            <h1 className="text-4xl lg:text-5xl font-bold text-text-primary leading-tight mb-6">
                                Track Your <span className="text-action">Wheel Strategy</span> Cost Basis
                            </h1>

                            <p className="text-lg text-text-secondary mb-8 leading-relaxed">
                                Stop losing money in spreadsheets. See your <strong className="text-text-primary">true break-even price</strong> after
                                months of selling puts and calls. The only tracker built for thetagang.
                            </p>

                            <div className="flex flex-wrap gap-4 mb-12">
                                <button onClick={onGetStarted} className="btn btn-primary text-base px-6 py-3">
                                    Start Tracking Free
                                </button>
                                <button onClick={onTryDemo} className="btn btn-secondary text-base px-6 py-3">
                                    See Demo Wheel
                                </button>
                            </div>

                            {/* Social Proof */}
                            <div className="flex items-center gap-6 text-sm text-text-secondary">
                                <div className="flex items-center gap-2">
                                    <Shield className="w-4 h-4" />
                                    <span>100% Private</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Target className="w-4 h-4" />
                                    <span>Built for r/thetagang</span>
                                </div>
                            </div>
                        </div>

                        {/* Right - Visual */}
                        <div className="relative">
                            {/* Mock Dashboard Card */}
                            <div className="card p-6 bg-secondary">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl font-bold text-text-primary">AAPL</span>
                                        <span className="text-sm text-text-secondary">$182.50</span>
                                        <span className="text-xs text-profit flex items-center gap-1">
                                            <TrendingUp className="w-3 h-3" />
                                            +1.25%
                                        </span>
                                    </div>
                                    <span className="text-xs px-2 py-1 rounded bg-neutral/20 text-neutral border border-neutral/30">
                                        Holding Shares
                                    </span>
                                </div>

                                {/* Stats */}
                                <div className="grid grid-cols-3 gap-4 mb-6">
                                    <div className="card bg-tertiary p-3">
                                        <p className="text-xs text-text-secondary mb-1">Cost Basis</p>
                                        <p className="text-xl font-bold text-text-primary tabular-nums">$168.50</p>
                                    </div>
                                    <div className="card bg-tertiary p-3">
                                        <p className="text-xs text-text-secondary mb-1">Premium</p>
                                        <p className="text-xl font-bold text-profit tabular-nums">+$1,650</p>
                                    </div>
                                    <div className="card bg-tertiary p-3">
                                        <p className="text-xs text-text-secondary mb-1">P&L</p>
                                        <p className="text-xl font-bold text-profit tabular-nums">+$1,400</p>
                                    </div>
                                </div>

                                {/* Mini Chart Placeholder */}
                                <div className="h-24 bg-tertiary rounded-lg flex items-end justify-around px-4 pb-2">
                                    <div className="w-2 bg-action rounded-t" style={{ height: '80%' }} />
                                    <div className="w-2 bg-action rounded-t" style={{ height: '70%' }} />
                                    <div className="w-2 bg-action rounded-t" style={{ height: '60%' }} />
                                    <div className="w-2 bg-action rounded-t" style={{ height: '50%' }} />
                                    <div className="w-2 bg-action rounded-t" style={{ height: '45%' }} />
                                    <div className="w-2 bg-profit rounded-t" style={{ height: '40%' }} />
                                </div>
                                <p className="text-xs text-text-secondary text-center mt-2">
                                    Cost basis dropping with each premium collected
                                </p>
                            </div>

                            {/* Floating Badge */}
                            <div className="absolute -top-4 -right-4 card bg-profit text-white px-4 py-2 shadow-lg">
                                <p className="text-xs font-medium">Break-even</p>
                                <p className="text-lg font-bold">$168.50</p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Features Section */}
            <section className="border-t border-border bg-secondary py-16">
                <div className="max-w-6xl mx-auto px-4">
                    <h2 className="text-2xl font-bold text-text-primary text-center mb-12">
                        Why Spreadsheets Fail for The Wheel
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <div className="w-12 h-12 rounded-lg bg-loss/20 text-loss flex items-center justify-center mx-auto mb-4">
                                <TrendingDown className="w-6 h-6" />
                            </div>
                            <h3 className="font-semibold text-text-primary mb-2">Lost Cost Basis</h3>
                            <p className="text-sm text-text-secondary">
                                After 10 premium collections, what's your REAL break-even? Spreadsheets make this painful.
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="w-12 h-12 rounded-lg bg-neutral/20 text-neutral flex items-center justify-center mx-auto mb-4">
                                <Target className="w-6 h-6" />
                            </div>
                            <h3 className="font-semibold text-text-primary mb-2">No Phase Tracking</h3>
                            <p className="text-sm text-text-secondary">
                                Are you selling puts or calls? Rows don't show where you are in the wheel cycle.
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="w-12 h-12 rounded-lg bg-action/20 text-action flex items-center justify-center mx-auto mb-4">
                                <DollarSign className="w-6 h-6" />
                            </div>
                            <h3 className="font-semibold text-text-primary mb-2">No Live P&L</h3>
                            <p className="text-sm text-text-secondary">
                                You need to manually check: "Am I profitable right now?" We show it instantly.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-16">
                <div className="max-w-2xl mx-auto px-4 text-center">
                    <h2 className="text-3xl font-bold text-text-primary mb-4">
                        See How Low Your Break-Even Can Go
                    </h2>
                    <p className="text-text-secondary mb-8">
                        Start tracking your wheel positions in 30 seconds. No signup required.
                    </p>
                    <div className="flex justify-center gap-4">
                        <button onClick={onGetStarted} className="btn btn-primary text-base px-8 py-3">
                            Start Tracking Free
                        </button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-border py-6">
                <div className="max-w-6xl mx-auto px-4 text-center text-sm text-text-secondary">
                    <p>Built for r/thetagang • Data stored locally on your device • Open source</p>
                </div>
            </footer>
        </div>
    );
}
