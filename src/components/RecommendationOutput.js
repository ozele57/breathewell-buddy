import React, { useState } from 'react';
import styles from './RecommendationOutput.module.css';

const TYPE_CONFIG = {
  controller: { label: 'Preventer medicine',    icon: '🛡️', tagline: 'Taken every day to keep asthma calm',     color: 'blue'   },
  reliever:   { label: 'Reliever / Rescue',     icon: '💨', tagline: 'Used when symptoms flare up',             color: 'green'  },
  adjunct:    { label: 'Extra support medicine',icon: '💊', tagline: 'Added on to help control asthma better',  color: 'amber'  },
  device:     { label: 'Inhaler device',        icon: '🫁', tagline: 'How to take the inhaled medicine',        color: 'purple' },
};

const SEV_BANNER = {
  intermittent:    { bg: 'linear-gradient(135deg,#E0F7F3,#E0F2FE)', text: '#0F766E', label: 'Symptoms are occasional — good news!', icon: '🌤️' },
  mild:            { bg: 'linear-gradient(135deg,#E0F2FE,#EFF6FF)',  text: '#1D4ED8', label: 'Mild persistent asthma',               icon: '🌥️' },
  moderate:        { bg: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)', text: '#92400E', label: 'Moderate persistent asthma',            icon: '⚠️' },
  moderate_severe: { bg: 'linear-gradient(135deg,#FEF3C7,#FEE2E2)', text: '#9A3412', label: 'Moderate–severe asthma',                icon: '🔶' },
  severe:          { bg: 'linear-gradient(135deg,#FFF1F2,#FFE4E6)',  text: '#9F1239', label: 'Severe persistent asthma',              icon: '🔴' },
};

// Patient-friendly literature citation
function LiteratureNote({ guidelines }) {
  if (!guidelines || guidelines.length === 0) return null;
  const sourceMap = {
    'GINA 2024':    { who: 'World Asthma Experts (GINA)',         year: '2024', url: 'https://ginasthma.org/reports/' },
    'GINA 2024 §4.1': { who: 'World Asthma Experts (GINA)',      year: '2024', url: 'https://ginasthma.org/reports/' },
    'GINA 2024 §4.2': { who: 'World Asthma Experts (GINA)',      year: '2024', url: 'https://ginasthma.org/reports/' },
    'GINA 2024 §4.3': { who: 'World Asthma Experts (GINA)',      year: '2024', url: 'https://ginasthma.org/reports/' },
    'GINA 2024 §4.4': { who: 'World Asthma Experts (GINA)',      year: '2024', url: 'https://ginasthma.org/reports/' },
    'GINA 2024 §4.5': { who: 'World Asthma Experts (GINA)',      year: '2024', url: 'https://ginasthma.org/reports/' },
    'GINA 2024 App A': { who: 'World Asthma Experts (GINA)',     year: '2024', url: 'https://ginasthma.org/reports/' },
    'GINA 2024 §3.4': { who: 'World Asthma Experts (GINA)',      year: '2024', url: 'https://ginasthma.org/reports/' },
    'GINA 2024 §6':   { who: 'World Asthma Experts (GINA)',      year: '2024', url: 'https://ginasthma.org/reports/' },
    'BTS/SIGN 2024':  { who: 'UK Asthma Guidelines (BTS/SIGN)',   year: '2024', url: 'https://www.sign.ac.uk/our-guidelines/british-guideline-on-the-management-of-asthma/' },
    'BTS/SIGN 2024 §6':{ who: 'UK Asthma Guidelines (BTS/SIGN)', year: '2024', url: 'https://www.sign.ac.uk/our-guidelines/british-guideline-on-the-management-of-asthma/' },
    'NAEPP 2020':     { who: 'US National Asthma Guidelines (NAEPP)', year: '2020', url: 'https://www.nhlbi.nih.gov/health-topics/all-publications-and-resources/2020-focused-updates-asthma-management-guidelines' },
    'BNFc 2024':      { who: 'British Children\'s Drug Reference (BNFc)', year: '2024', url: 'https://bnfc.nice.org.uk/' },
    'MHRA 2019':      { who: 'UK Medicines Safety Authority (MHRA)', year: '2019', url: 'https://www.gov.uk/drug-safety-update' },
  };

  const sources = [...new Set(guidelines)].map(g => sourceMap[g]).filter(Boolean);
  if (sources.length === 0) return null;

  return (
    <div className={styles.literatureNote}>
      <div className={styles.literatureTitle}>📖 Why is this recommended?</div>
      <div className={styles.literatureBody}>
        This medicine is recommended by{' '}
        {sources.map((s, i) => (
          <span key={i}>
            <a href={s.url} target="_blank" rel="noreferrer" className={styles.literatureLink}>
              {s.who} ({s.year})
            </a>
            {i < sources.length - 1 ? ' and ' : ''}
          </span>
        ))}
        {' '}as part of the international standard of care for childhood asthma.
        You can click the links above to read the full guidelines (in English).
      </div>
    </div>
  );
}

function MedCard({ med }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = TYPE_CONFIG[med.type] || TYPE_CONFIG.adjunct;

  // Patient-friendly rationale: strip clinical jargon where possible
  const friendlyRationale = med.rationale
    ? med.rationale
        .replace(/\(GINA \d{4}[^)]*\)/g, '')
        .replace(/\(BTS\/SIGN \d{4}[^)]*\)/g, '')
        .replace(/\(BNFc \d{4}\)/g, '')
        .replace(/\(NAEPP \d{4}\)/g, '')
        .replace(/\(MHRA \d{4}\)/g, '')
        .replace(/  +/g, ' ')
        .trim()
    : '';

  return (
    <div className={`${styles.medCard} ${styles[`medCard_${cfg.color}`]}`}>
      <div className={styles.medHeader} onClick={() => setExpanded(e => !e)}>
        <div className={styles.medIconWrap}>
          <span className={styles.medIcon}>{cfg.icon}</span>
        </div>
        <div className={styles.medMain}>
          <div className={styles.medType}>{cfg.label}</div>
          <div className={styles.medName}>{med.name}</div>
          <div className={styles.medTagline}>{cfg.tagline}</div>
          <div className={styles.medDose}>
            <strong>{med.dosage}</strong>
            {med.frequency ? ` · ${med.frequency}` : ''}
            {med.route ? ` · ${med.route}` : ''}
          </div>
        </div>
        <button className={styles.expandBtn} aria-label="Toggle details">
          {expanded ? '▲' : '▼ More info'}
        </button>
      </div>

      {expanded && (
        <div className={styles.medBody}>
          {friendlyRationale && (
            <p className={styles.rationale}>{friendlyRationale}</p>
          )}
          {med.duration && (
            <div className={styles.durationBox}>
              <span className={styles.durationIcon}>⏱️</span>
              <div>
                <div className={styles.durationLabel}>How long &amp; what to watch for</div>
                <div className={styles.durationText}>{med.duration}</div>
              </div>
            </div>
          )}
          <LiteratureNote guidelines={med.guidelines} />
        </div>
      )}
    </div>
  );
}

function AlertCard({ alert }) {
  const isEmergency = alert.severity === 'emergency';
  const isMajor     = alert.severity === 'major';
  return (
    <div className={`${styles.alertCard} ${isEmergency ? styles.alertEmergency : isMajor ? styles.alertMajor : styles.alertMod}`}>
      <div className={styles.alertIcon}>{isEmergency ? '🚨' : isMajor ? '⛔' : '⚠️'}</div>
      <div className={styles.alertBody}>
        <div className={styles.alertTitle}>{alert.title}</div>
        <p className={styles.alertDesc}>{alert.description}</p>
        {alert.recommendation && (
          <p className={styles.alertRec}><strong>What to do:</strong> {alert.recommendation}</p>
        )}
      </div>
    </div>
  );
}

function StepPill({ steps }) {
  const statusColors = { done: 'var(--teal-500)', clear: 'var(--teal-500)', warning: 'var(--amber-600)', emergency: 'var(--rose-600)' };
  return (
    <div className={styles.stepsRow}>
      {steps.map((s, i) => (
        <React.Fragment key={s.step}>
          <div className={styles.stepItem}>
            <div className={styles.stepCircle} style={{ background: statusColors[s.status] || 'var(--gray-300)' }}>
              {s.status === 'emergency' ? '🚨' : s.status === 'warning' ? '⚠' : '✓'}
            </div>
            <div className={styles.stepLabel}>{s.label}</div>
          </div>
          {i < steps.length - 1 && <div className={styles.stepLine} />}
        </React.Fragment>
      ))}
    </div>
  );
}

export default function RecommendationOutput({ result, patientData, onReset }) {
  const { medications, alerts, metrics, steps, ageBandInfo, bmiInfo, adherenceAlerts, inputWarnings } = result;
  const banner = SEV_BANNER[patientData.severity] || SEV_BANNER.moderate;

  const controllers = medications.filter(m => m.type === 'controller');
  const relievers   = medications.filter(m => m.type === 'reliever');
  const adjuncts    = medications.filter(m => m.type === 'adjunct');
  const devices     = medications.filter(m => m.type === 'device');

  return (
    <div className={styles.output}>

      {/* Top bar */}
      <div className={styles.topBar}>
        <div>
          <h2 className={styles.title}>Your asthma medicine plan 💊</h2>
          <p className={styles.subtitle}>
            {patientData.ageUnit === 'months'
              ? `${patientData.ageInput} months old`
              : `${patientData.ageYears?.toFixed(1) || patientData.ageInput} years old`}
            {' · '}{patientData.weight} kg
            {patientData.height ? ` · ${patientData.height} cm` : ''}
            {bmiInfo ? ` · BMI ${bmiInfo.value}` : ''}
            {ageBandInfo ? ` · ${ageBandInfo.label}` : ''}
          </p>
          <p className={styles.auditId}>Reference ID: <strong>{patientData.auditId}</strong></p>
        </div>
        <button className={styles.resetBtn} onClick={onReset}>← Start over</button>
      </div>

      {/* Input warnings */}
      {inputWarnings && inputWarnings.length > 0 && (
        <div className={styles.inputWarnings}>
          {inputWarnings.map((w, i) => <div key={i}>⚠ {w}</div>)}
        </div>
      )}

      {/* Severity banner */}
      <div className={styles.severityBanner} style={{ background: banner.bg, color: banner.text }}>
        <span className={styles.bannerIcon}>{banner.icon}</span>
        <div>
          <div className={styles.bannerLabel}>{banner.label}</div>
          <div className={styles.bannerSub}>Based on the information you provided · Always confirm with your doctor</div>
        </div>
      </div>

      {/* Pipeline */}
      {steps && steps.length > 0 && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>✅ How we worked this out</div>
          <StepPill steps={steps} />
        </div>
      )}

      {/* Adherence alerts */}
      {adherenceAlerts && adherenceAlerts.length > 0 && (
        <div className={`${styles.section} ${styles.sectionAmber}`}>
          <div className={styles.sectionTitle}>💡 Things to improve first</div>
          <p className={styles.sectionNote}>Fixing these can make the biggest difference to asthma control — even before changing medicines.</p>
          {adherenceAlerts.map((a, i) => (
            <div key={i} className={styles.adherenceAlert}>{a}</div>
          ))}
        </div>
      )}

      {/* Safety alerts — emergency first */}
      {alerts.length > 0 && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>🛡 Important safety notices</div>
          {alerts.map((a, i) => <AlertCard key={i} alert={a} />)}
        </div>
      )}

      {/* Medications grouped */}
      {medications.length === 0 ? (
        <div className={styles.section}>
          <div className={styles.empty}>All medicine options were removed due to safety concerns. Please review the safety notices above and consult your doctor.</div>
        </div>
      ) : (
        <>
          {controllers.length > 0 && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>🛡️ Preventer medicines — take every day</div>
              <p className={styles.sectionNote}>These medicines reduce swelling in the airways to prevent attacks. They don't give instant relief — they build up over days.</p>
              {controllers.map((m, i) => <MedCard key={i} med={m} />)}
            </div>
          )}
          {relievers.length > 0 && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>💨 Reliever medicines — use when needed</div>
              <p className={styles.sectionNote}>These open up the airways quickly when breathing gets difficult. Keep one with the child at all times.</p>
              {relievers.map((m, i) => <MedCard key={i} med={m} />)}
            </div>
          )}
          {adjuncts.length > 0 && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>💊 Extra support medicines</div>
              <p className={styles.sectionNote}>These are added on top of the main medicines to give extra control.</p>
              {adjuncts.map((m, i) => <MedCard key={i} med={m} />)}
            </div>
          )}
          {devices.length > 0 && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>🫁 How to take the inhaler</div>
              {devices.map((m, i) => <MedCard key={i} med={m} />)}
            </div>
          )}
        </>
      )}

      {/* Disclaimer */}
      <div className={styles.disclaimer}>
        <strong>⚕ Important:</strong> This plan is a guide only. Always show it to your doctor or pharmacist before
        giving any medicine to a child. Reference ID: {patientData.auditId} · Generated {new Date().toLocaleDateString()}
      </div>
    </div>
  );
}
