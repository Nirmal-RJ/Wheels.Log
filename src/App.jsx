import { useState, useEffect } from 'react';
import { WheelProvider, useWheel } from './context/WheelContext';
import Dashboard from './components/Dashboard/Dashboard';
import LandingHero from './components/Landing/LandingHero';
import { getAllDemoWheels } from './utils/demoData';

function AppContent() {
  const { wheels, loadDemoData, setActiveWheel } = useWheel();
  const [showLanding, setShowLanding] = useState(true);

  // Check if user has existing data - skip landing if they do
  useEffect(() => {
    if (wheels.length > 0) {
      setShowLanding(false);
    }
  }, []);

  const handleGetStarted = () => {
    setShowLanding(false);
  };

  const handleTryDemo = () => {
    // Load demo data if not already loaded
    const hasDemoData = wheels.some(w => w.ticker === 'AAPL' && w.notes?.includes('Demo'));
    if (!hasDemoData) {
      const demoWheels = getAllDemoWheels();
      loadDemoData(demoWheels);
      setActiveWheel(demoWheels[0].id);
    }
    setShowLanding(false);
  };

  const handleShowLanding = () => {
    setShowLanding(true);
  };

  if (showLanding) {
    return (
      <LandingHero
        onGetStarted={handleGetStarted}
        onTryDemo={handleTryDemo}
      />
    );
  }

  return <Dashboard onShowLanding={handleShowLanding} />;
}

function App() {
  return (
    <WheelProvider>
      <AppContent />
    </WheelProvider>
  );
}

export default App;
