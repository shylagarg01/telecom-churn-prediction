import React, { useState } from 'react';
import { Layout } from './components/layout/Layout';
import { Overview } from './pages/Overview';
import { Predict } from './pages/Predict';
import { Customers } from './pages/Customers';
import { Models } from './pages/Models';
import { Explainability } from './pages/Explainability';
import { Insights } from './pages/Insights';
import { History } from './pages/History';
import { About } from './pages/About';
import { Settings } from './pages/Settings';

export function App() {
  const [activeTab, setActiveTab] = useState<string>('overview');

  const renderActivePage = () => {
    switch (activeTab) {
      case 'overview':
        return <Overview setActiveTab={setActiveTab} />;
      case 'predict':
        return <Predict />;
      case 'customers':
        return <Customers />;
      case 'models':
        return <Models />;
      case 'explainability':
        return <Explainability />;
      case 'insights':
        return <Insights />;
      case 'history':
        return <History />;
      case 'about':
        return <About />;
      case 'settings':
        return <Settings />;
      default:
        return <Overview setActiveTab={setActiveTab} />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderActivePage()}
    </Layout>
  );
}

export default App;
