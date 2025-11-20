import { useState } from 'react';
import { AudioRecorder } from './components/AudioRecorder';
import type { InsultResult } from './components/AudioRecorder';
import { ResultsDisplay } from './components/ResultsDisplay';
import './App.css';

function App() {
  const [result, setResult] = useState<InsultResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleResult = (newResult: InsultResult) => {
    setResult(newResult);
    setError(null);
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    setResult(null);
  };

  const handleNewInsult = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">⚔️ Critical Mockery ⚔️</h1>
        <p className="app-subtitle">
          The Vicious Mockery Insult Analyzer for D&D 5e
        </p>
      </header>

      <main className="app-main">
        {!result && (
          <div className="landing-section">
            <div className="intro-text">
              <p>
                Step forth, brave adventurer! Test your wit and verbal prowess
                with the ancient art of <strong>Vicious Mockery</strong>.
              </p>
              <p>
                Speak your most cutting insult into the aether, and let the bardic
                council judge its effectiveness!
              </p>
              <div className="instructions">
                <h3>How It Works:</h3>
                <ol>
                  <li>Click the button to begin recording</li>
                  <li>Deliver your insult (up to 2 minutes)</li>
                  <li>Stop recording and await judgment</li>
                  <li>Receive your score and damage modifier</li>
                </ol>
              </div>
            </div>

            <AudioRecorder onResult={handleResult} onError={handleError} />

            {error && (
              <div className="error-message">
                <span className="error-icon">⚠️</span>
                <p>{error}</p>
              </div>
            )}
          </div>
        )}

        {result && <ResultsDisplay result={result} onNewInsult={handleNewInsult} />}
      </main>

      <footer className="app-footer">
        <p>May your insults be as sharp as your blade 🗡️</p>
      </footer>
    </div>
  );
}

export default App;
