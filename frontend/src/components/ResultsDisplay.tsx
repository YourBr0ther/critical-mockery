import type { InsultResult } from './AudioRecorder';
import './ResultsDisplay.css';

interface ResultsDisplayProps {
  result: InsultResult;
  onNewInsult: () => void;
}

export function ResultsDisplay({ result, onNewInsult }: ResultsDisplayProps) {
  const getScoreRating = (score: number): string => {
    if (score <= 3) return 'Apprentice Attempt';
    if (score <= 6) return 'Competent Jibe';
    if (score <= 8) return 'Masterful Mockery';
    return 'CRITICAL MOCKERY!';
  };

  const getScoreColor = (score: number): string => {
    if (score <= 3) return '#666';
    if (score <= 6) return '#daa520';
    if (score <= 8) return '#ff8c00';
    return '#dc143c';
  };

  return (
    <div className="results-display">
      <div className="results-header">
        <h2>🎭 Judgment Rendered 🎭</h2>
      </div>

      <div className="score-container">
        <div className="main-score" style={{ borderColor: getScoreColor(result.score) }}>
          <div className="score-number">{result.score}</div>
          <div className="score-label">/ 10</div>
        </div>
        <div className="score-rating" style={{ color: getScoreColor(result.score) }}>
          {getScoreRating(result.score)}
        </div>
      </div>

      <div className="damage-modifier">
        <h3>⚔️ Damage Roll ⚔️</h3>
        <div className="damage-value">{result.damageModifier}</div>
        <p className="damage-description">psychic damage</p>
      </div>

      <div className="commentary">
        <h3>Bardic Commentary</h3>
        <p className="commentary-text">"{result.commentary}"</p>
      </div>

      <div className="transcription">
        <h3>Your Insult</h3>
        <p className="transcription-text">{result.transcription}</p>
      </div>

      <div className="breakdown">
        <h3>Score Breakdown</h3>
        <div className="breakdown-grid">
          <div className="breakdown-item">
            <span className="breakdown-label">Creativity</span>
            <div className="breakdown-bar">
              <div
                className="breakdown-fill"
                style={{ width: `${result.breakdown.creativity * 10}%` }}
              ></div>
            </div>
            <span className="breakdown-score">{result.breakdown.creativity}/10</span>
          </div>

          <div className="breakdown-item">
            <span className="breakdown-label">Wit</span>
            <div className="breakdown-bar">
              <div
                className="breakdown-fill"
                style={{ width: `${result.breakdown.wit * 10}%` }}
              ></div>
            </div>
            <span className="breakdown-score">{result.breakdown.wit}/10</span>
          </div>

          <div className="breakdown-item">
            <span className="breakdown-label">D&D Flavor</span>
            <div className="breakdown-bar">
              <div
                className="breakdown-fill"
                style={{ width: `${result.breakdown.dndFlavor * 10}%` }}
              ></div>
            </div>
            <span className="breakdown-score">{result.breakdown.dndFlavor}/10</span>
          </div>

          <div className="breakdown-item">
            <span className="breakdown-label">Delivery</span>
            <div className="breakdown-bar">
              <div
                className="breakdown-fill"
                style={{ width: `${result.breakdown.delivery * 10}%` }}
              ></div>
            </div>
            <span className="breakdown-score">{result.breakdown.delivery}/10</span>
          </div>
        </div>
      </div>

      <button className="new-insult-button" onClick={onNewInsult}>
        <span>🎲</span>
        Cast Another Mockery
      </button>
    </div>
  );
}
