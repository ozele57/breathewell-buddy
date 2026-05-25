import React from 'react';
import styles from './AboutTab.module.css';

const SOURCES = [
  { name: 'GINA 2024', full: 'Global Strategy for Asthma Management and Prevention (2024)', role: 'Primary stepwise therapy framework, ICS-formoterol SMART regimen, paediatric age-band tracks (0–5, 6–11, 12–17 yr).', url: 'https://ginasthma.org/reports/' },
  { name: 'BTS/SIGN 2024', full: 'British Guideline on the Management of Asthma (SIGN 158, 2024 update)', role: 'Weight-based paediatric prednisolone dosing (1 mg/kg/day, max 40 mg), exacerbation protocols, adherence assessment.', url: 'https://www.sign.ac.uk/our-guidelines/british-guideline-on-the-management-of-asthma/' },
  { name: 'NAEPP 2020', full: 'Focused Updates to the Asthma Management Guidelines (NHLBI)', role: 'Age-stratified treatment tracks (0–4, 5–11, 12+ yr), updated LAMA and LTRA controller recommendations.', url: 'https://www.nhlbi.nih.gov/health-topics/all-publications-and-resources/2020-focused-updates-asthma-management-guidelines' },
  { name: 'BNFc 2024', full: 'British National Formulary for Children', role: 'Drug interaction matrix, allergy contraindication data, paediatric dose ranges, device recommendations.', url: 'https://bnfc.nice.org.uk/' },
  { name: 'MHRA 2019', full: 'Medicines & Healthcare products Regulatory Agency — Montelukast Safety Advisory', role: 'Neuropsychiatric adverse effects monitoring requirements for montelukast.', url: 'https://www.gov.uk/drug-safety-update' },
];

const PIPELINE = [
  { step: 1, label: 'Patient Intake & Inputs',        desc: 'Age in years or months, height for BMI, weight, sex, anonymous patient ID, clinical notes.' },
  { step: 2, label: 'Danger Signs Check',             desc: 'Screens for acute life-threatening features. Triggers Emergency Pathway if detected.' },
  { step: 3, label: 'Normalise & Assess Severity',    desc: 'Calculates BMI, maps symptoms to GINA Steps 1–5, flags obesity impact on asthma control.' },
  { step: 4, label: 'Age-Band Pathway Selection',     desc: 'Routes to Preschool (0–5 yr), School-age (6–11 yr), or Adolescent (12–17 yr) protocol.' },
  { step: 5, label: 'Adherence & Technique Check',    desc: 'Assesses inhaler technique, daily controller use, trigger avoidance, and action plan status.' },
  { step: 6, label: 'Literature & Safety Verification', desc: 'Checks drug-drug interactions and allergy contraindications. Removes unsafe drugs from recommendations.' },
  { step: 7, label: 'Recommendations & Audit ID',     desc: 'Outputs final medicines with citations and generates a unique Audit ID for traceability.' },
];

const RULE_PHASES = [
  { phase: 'Phase 1 — Controller rules', desc: 'Severity x age-band rules (R-CTRL-1 through R-SEV-2) select the appropriate controller and reliever therapy across 5 GINA steps.' },
  { phase: 'Phase 2 — Exacerbation rules', desc: 'R-DOSE-1 and R-DOSE-2 calculate weight-based prednisolone dose (1 mg/kg/day, max 40 mg) with a strict 3-5 day maximum duration.' },
  { phase: 'Phase 3 — Device rules', desc: 'R-DEV-1 (age under 6: pMDI + spacer + mask) and R-DEV-2 (age 6+: large-volume spacer + mouthpiece) per GINA 2024 Appendix A.' },
  { phase: 'Phase 4 — Safety validation', desc: 'INTERACTION_DATABASE is cross-referenced against patient medications. Major interactions remove the conflicting drug. ALLERGEN_DRUG_MAP applies class exclusions for documented allergies.' },
];

const LIMITS = [
  'For children aged 0–17 years with a confirmed or suspected asthma diagnosis.',
  'Covers GINA 2024 severity levels: intermittent, mild, moderate, moderate-severe (Step 4), and severe persistent.',
  'Does NOT diagnose asthma — only recommends medicines after a diagnosis is made.',
  'Does NOT cover biologic medicines (omalizumab, mepolizumab) — these need specialist doctors.',
  'Drug interaction checks cover common high-risk pairs from BNFc 2024, not all possible interactions.',
  "BMI cut-offs used are approximate guides — use your doctor's growth charts for precise values.",
  'All recommendations must be confirmed by a qualified doctor or pharmacist before use.',
  'This tool is NOT for use in emergencies — call 199, 767, or 112 in a life-threatening situation.',
  'This system is a deterministic rule engine — it does not use machine learning and makes no accuracy claims.',
];

export default function AboutTab() {
  return (
    <div className={styles.container}>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>📐 7-Step CDSS Architecture</div>
        <p className={styles.body}>
          BreatheWell Buddy implements a <strong>forward-chaining rule engine</strong> encoding clinical
          knowledge from four major international asthma guidelines, following a 7-step pipeline:
        </p>
        <div className={styles.pipeline}>
          {PIPELINE.map(s => (
            <div key={s.step} className={styles.pipelineStep}>
              <div className={styles.pipelineNum}>{s.step}</div>
              <div>
                <div className={styles.pipelineLabel}>{s.label}</div>
                <div className={styles.pipelineDesc}>{s.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>📚 Knowledge base &amp; guideline sources</div>
        <p className={styles.note}>All clinical rules are traceable to a specific guideline section. Click any source to open the full document.</p>
        {SOURCES.map(s => (
          <div key={s.name} className={styles.sourceRow}>
            <a href={s.url} target="_blank" rel="noreferrer" className={styles.sourceName}>{s.name} ↗</a>
            <div className={styles.sourceFull}>{s.full}</div>
            <div className={styles.sourceRole}>{s.role}</div>
          </div>
        ))}
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>⚙ Rule engine design</div>
        <p className={styles.body}>
          The inference engine uses a <strong>forward-chaining production rule system</strong> with four phases:
        </p>
        <div className={styles.rulePhases}>
          {RULE_PHASES.map(r => (
            <div key={r.phase} className={styles.rulePhaseRow}>
              <div className={styles.rulePhaseLabel}>{r.phase}</div>
              <div className={styles.rulePhaseDesc}>{r.desc}</div>
            </div>
          ))}
        </div>
        <p className={styles.note} style={{ marginTop: 12 }}>
          <strong>Note on accuracy claims:</strong> This system is deterministic — not a machine learning model.
          It makes no F1 scores, precision/recall, or probabilistic accuracy claims.
          Its correctness is validated against the source guidelines.
        </p>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>⚕ Scope &amp; limitations</div>
        <ul className={styles.limitList}>
          {LIMITS.map((l, i) => <li key={i}>{l}</li>)}
        </ul>
      </div>

    </div>
  );
}
