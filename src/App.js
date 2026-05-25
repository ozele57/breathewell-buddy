import React, { useState, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import PatientForm from './components/PatientForm';
import RecommendationOutput from './components/RecommendationOutput';
import GuidelinesTab from './components/GuidelinesTab';
import SafetyChecker from './components/SafetyChecker';
import AboutTab from './components/AboutTab';
import { generateRecommendations } from './utils/ruleEngine';
import { getSession, clearSession } from './utils/auth';
import './App.css';

const TABS = [
  { key: 'recommender', label: '💊 Get Medicine Advice' },
  { key: 'safety',      label: '🛡 Drug Interactions'   },
  { key: 'guidelines',  label: '📖 Guidelines'          },
  { key: 'about',       label: 'ℹ About'               },
];

export default function App() {
  const [session, setSession]         = useState(null);
  const [authReady, setAuthReady]     = useState(false);
  const [activeTab, setActiveTab]     = useState('recommender');
  const [result, setResult]           = useState(null);
  const [patientData, setPatientData] = useState(null);
  const [tabKey, setTabKey]           = useState(0); // for re-mount animation

  // Restore session on load
  useEffect(() => {
    const s = getSession();
    if (s) setSession(s);
    setAuthReady(true);
  }, []);

  function handleAuth(s) { setSession(s); }

  function handleLogout() {
    clearSession();
    setSession(null);
    setResult(null);
    setPatientData(null);
    setActiveTab('recommender');
  }

  function handleFormSubmit(data) {
    setResult(generateRecommendations(data));
    setPatientData(data);
  }

  function handleReset() { setResult(null); setPatientData(null); }

  function switchTab(key) {
    setActiveTab(key);
    setTabKey(k => k + 1);
    if (key !== 'recommender') { setResult(null); setPatientData(null); }
  }

  // Splash while checking session
  if (!authReady) {
    return (
      <div className="splash">
        <div className="splashIcon">🫁</div>
        <div className="splashSpinner" />
      </div>
    );
  }

  // Show login if no session
  if (!session) return <LoginPage onAuth={handleAuth} />;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-logo">
          <div className="logo-icon">🫁</div>
          <div>
            <div className="logo-title">BreatheWell Buddy</div>
            <div className="logo-sub">Children's Asthma Medicine Guide · GINA 2024</div>
          </div>
        </div>
        <nav className="app-nav">
          {TABS.map(t => (
            <button key={t.key}
              className={`nav-btn ${activeTab === t.key ? 'nav-btn--active' : ''}`}
              onClick={() => switchTab(t.key)}>
              {t.label}
            </button>
          ))}
        </nav>
        <div className="app-user">
          <span className="user-avatar">{session.fullName?.[0]?.toUpperCase() || '?'}</span>
          <span className="user-name">{session.fullName?.split(' ')[0]}</span>
          <button className="logout-btn" onClick={handleLogout} title="Sign out">
            Sign out
          </button>
        </div>
      </header>

      <main className="app-main">
        <div className="app-content" key={tabKey}>
          {activeTab === 'recommender' && (
            result
              ? <RecommendationOutput result={result} patientData={patientData} onReset={handleReset} />
              : <PatientForm onSubmit={handleFormSubmit} />
          )}
          {activeTab === 'safety'     && <SafetyChecker />}
          {activeTab === 'guidelines' && <GuidelinesTab />}
          {activeTab === 'about'      && <AboutTab />}
        </div>
      </main>

      <footer className="app-footer">
        BreatheWell Buddy · For guidance only — always confirm with your doctor or pharmacist · GINA 2024 · BTS/SIGN 2024
      </footer>
    </div>
  );
}
