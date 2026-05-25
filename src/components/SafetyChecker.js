import React, { useState, useEffect } from 'react';
import { INTERACTION_DATABASE, KNOWN_MEDICATIONS } from '../data/knowledgeBase';
import styles from './SafetyChecker.module.css';

function LiveSuggestions({ input, onSelect }) {
  if (!input || input.length < 2) return null;
  const last = input.split(/[\n,;]+/).pop().trim().toLowerCase();
  if (!last || last.length < 2) return null;
  const matches = KNOWN_MEDICATIONS.filter(k => k.startsWith(last) || k.includes(last)).slice(0, 6);
  if (!matches.length) return null;
  return (
    <div className={styles.liveSuggestions}>
      <div className={styles.suggestTitle}>Suggestions:</div>
      {matches.map(m => (
        <button key={m} type="button" className={styles.suggestItem} onMouseDown={e => { e.preventDefault(); onSelect(m); }}>
          {m}
        </button>
      ))}
    </div>
  );
}

export default function SafetyChecker() {
  const [input, setInput] = useState('');
  const [results, setResults] = useState(null);
  const [liveResults, setLiveResults] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Real-time interaction check as user types
  useEffect(() => {
    if (!input.trim()) { setLiveResults([]); return; }
    const tokens = input.toLowerCase().split(/[\n,;]+/).map(t => t.trim()).filter(t => t.length > 2);
    if (tokens.length < 2) { setLiveResults([]); return; }

    const found = [];
    tokens.forEach(tok => {
      Object.entries(INTERACTION_DATABASE).forEach(([drug, interactions]) => {
        if (!tok.includes(drug) && !drug.includes(tok)) return;
        interactions.forEach(ix => {
          tokens.forEach(tok2 => {
            if (tok2 === tok) return;
            const matches = ix.interactsWith.some(k => tok2.includes(k) || k.includes(tok2));
            if (!matches) return;
            const matchedKw = ix.interactsWith.find(k => tok2.includes(k) || k.includes(tok2));
            const key = `${drug}-${matchedKw}`;
            if (found.some(f => f.key === key)) return;
            found.push({ key, drug, interactsWith: matchedKw, ...ix });
          });
        });
      });
    });
    setLiveResults(found);
  }, [input]);

  function check() {
    const tokens = input.toLowerCase().split(/[\n,;]+/).map(t => t.trim()).filter(Boolean);
    const found = [];
    tokens.forEach(tok => {
      Object.entries(INTERACTION_DATABASE).forEach(([drug, interactions]) => {
        if (!tok.includes(drug) && !drug.includes(tok)) return;
        interactions.forEach(ix => {
          tokens.forEach(tok2 => {
            if (tok2 === tok) return;
            const matches = ix.interactsWith.some(k => tok2.includes(k) || k.includes(tok2));
            if (!matches) return;
            const matchedKw = ix.interactsWith.find(k => tok2.includes(k) || k.includes(tok2));
            const key = `${drug}-${matchedKw}`;
            if (found.some(f => f.key === key)) return;
            found.push({ key, drug, interactsWith: matchedKw, ...ix });
          });
        });
      });
    });
    setResults(found);
  }

  function appendSuggestion(word) {
    // Replace the last partial token with the selected drug name
    const raw = input.trimEnd();
    const lastComma = Math.max(raw.lastIndexOf(','), raw.lastIndexOf(';'));
    const base = lastComma >= 0 ? raw.slice(0, lastComma + 1) + ' ' : '';
    const newVal = base + word + ', ';
    setInput(newVal);
    setShowSuggestions(false);
  }

  const allInteractions = Object.entries(INTERACTION_DATABASE).flatMap(([drug, ixs]) =>
    ixs.map(ix => ({ drug, ...ix }))
  );

  return (
    <div className={styles.container}>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>🔍 Drug interaction lookup</div>
        <p className={styles.note}>Enter drug names below. Interactions are checked in real-time as you type. Use the Check button for the full report.</p>
        <label className={styles.label}>Drug names (comma or newline separated)</label>
        <div style={{ position: 'relative' }}>
          <textarea
            className={styles.textarea}
            rows={3}
            value={input}
            onChange={e => { setInput(e.target.value); setShowSuggestions(true); }}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 300)}
            placeholder="e.g. salbutamol, propranolol, prednisolone, theophylline…"
          />
          {showSuggestions && (
            <LiveSuggestions input={input} onSelect={appendSuggestion} />
          )}
        </div>

        {/* Live results banner */}
        {liveResults.length > 0 && (
          <div className={styles.liveAlert}>
            ⚠ {liveResults.length} interaction(s) detected while typing —
            {liveResults.map(r => ` ${r.drug} ↔ ${r.interactsWith} (${r.severity})`).join(';')}
          </div>
        )}
        {input.trim() && liveResults.length === 0 && input.split(/[\n,;]+/).filter(t => t.trim().length > 2).length >= 2 && (
          <div className={styles.liveOk}>✅ No interactions detected for entered drugs</div>
        )}

        <button className={styles.btn} onClick={check}>Check interactions (full report)</button>
      </div>

      {/* Full check results */}
      {results !== null && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Results</div>
          {results.length === 0 ? (
            <div className={styles.ok}>✅ No interactions detected between the entered drugs in the knowledge base.</div>
          ) : (
            results.map((r, i) => (
              <div key={i} className={`${styles.alertCard} ${r.severity === 'major' ? styles.major : styles.moderate}`}>
                <div className={styles.alertIcon}>{r.severity === 'major' ? '⛔' : '⚠️'}</div>
                <div>
                  <div className={styles.alertTitle}>
                    {r.severity === 'major' ? 'Major' : 'Moderate'} interaction: {r.drug} ↔ {r.interactsWith}
                  </div>
                  <p className={styles.alertDesc}>{r.description}</p>
                  <p className={styles.alertMech}><em>Mechanism:</em> {r.mechanism}</p>
                  <p className={styles.alertRec}><strong>Recommendation:</strong> {r.recommendation}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Encoded matrix */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>📋 Encoded interaction matrix</div>
        <p className={styles.note}>Curated high-priority interactions sourced from BNFc 2024. Not a substitute for a comprehensive reference (Lexicomp, Micromedex).</p>
        {allInteractions.map((ix, i) => (
          <div key={i} className={styles.matrixRow}>
            <span className={`${styles.sevBadge} ${ix.severity === 'major' ? styles.sevMajor : styles.sevMod}`}>
              {ix.severity}
            </span>
            <div>
              <div className={styles.matrixDrugs}>{ix.drug} ↔ {ix.interactsWith.join(', ')}</div>
              <div className={styles.matrixDesc}>{ix.description}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
