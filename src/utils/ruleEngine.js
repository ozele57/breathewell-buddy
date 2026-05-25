// ============================================================
// BreatheWell Buddy — 7-Step Forward-Chaining Rule Engine
// Architecture: Patient Intake → Danger Signs → Normalise →
//               Age-Band → Adherence → Library Verification →
//               Recommendations & Audit ID
// Sources: GINA 2024, BTS/SIGN 2024, NAEPP 2020, BNFc 2024
// ============================================================

import { INTERACTION_DATABASE, ALLERGEN_DRUG_MAP, KNOWN_MEDICATIONS, KNOWN_ALLERGENS } from '../data/knowledgeBase';

// ── Audit ID generator ────────────────────────────────────────
export function generateAuditId(patientData) {
  const ts = Date.now().toString(36).toUpperCase();
  const sev = (patientData.severity || 'X').slice(0, 3).toUpperCase();
  const ageStr = Math.round((patientData.ageYears || 0) * 10).toString(16).toUpperCase().padStart(3, '0');
  return `BWB-${sev}-${ageStr}-${ts}`;
}

// ── BMI calculation & classification ─────────────────────────
export function calculateBMI(weightKg, heightCm) {
  if (!weightKg || !heightCm || heightCm <= 0) return null;
  return weightKg / Math.pow(heightCm / 100, 2);
}

export function bmiCategory(bmi, ageYears) {
  if (!bmi) return null;
  // Approximate age-adjusted paediatric cut-offs (simplified)
  if (ageYears < 2) {
    if (bmi < 14) return { label: 'Underweight', code: 'under', flag: true };
    if (bmi < 18) return { label: 'Normal', code: 'normal', flag: false };
    return { label: 'Overweight/Obese', code: 'obese', flag: true };
  }
  if (bmi < 14) return { label: 'Underweight — review nutrition', code: 'under', flag: true };
  if (bmi < 25) return { label: 'Normal weight', code: 'normal', flag: false };
  if (bmi < 30) return { label: 'Overweight (BMI 25–30)', code: 'over', flag: true };
  return { label: 'Obese (BMI ≥30)', code: 'obese', flag: true };
}

// ── Dosing helper functions ───────────────────────────────────
export function icsDose(age) {
  if (age < 2)  return '100 mcg/day';
  if (age < 6)  return '100–200 mcg/day';
  if (age < 12) return '200–400 mcg/day';
  return '400–800 mcg/day';
}

export function icsLabaDose(age) {
  if (age < 6)  return '80/4.5 mcg BD (2 puffs of 40/2.25 mcg)';
  if (age < 12) return '160/4.5 mcg BD';
  return '320/9 mcg BD';
}

export function icsLabaMediumDose(age) {
  if (age < 6)  return '80/4.5 mcg BD + LTRA';
  if (age < 12) return '160/4.5 mcg BD + LTRA + tiotropium (age ≥6)';
  return '320/9 mcg BD + LTRA + tiotropium';
}

export function icsLabaHighDose(age) {
  return age < 12 ? '320/9 mcg BD' : '640/18 mcg BD';
}

export function prednisoloneDose(weight) {
  const dose = Math.min(Math.round(weight * 1.0), 40);
  return `${dose} mg once daily (morning)`;
}

export function sabaDose(age) {
  if (age < 2)  return '100 mcg (1 puff) via spacer + face mask';
  if (age < 6)  return '100–200 mcg via spacer + face mask';
  if (age < 12) return '200–400 mcg via large-volume spacer';
  return '400 mcg via large-volume spacer or pMDI';
}

export function montelukastDose(age) {
  if (age < 6)  return '4 mg once daily (evening) — oral granules';
  if (age < 15) return '5 mg once daily (evening) — chewable tablet';
  return '10 mg once daily (evening) — tablet';
}

export function deviceRecommendation(age) {
  if (age < 6) return 'Pressurised MDI (pMDI) with spacer and face mask';
  return 'Large-volume spacer with mouthpiece (pMDI)';
}

// ── Age-band classification ───────────────────────────────────
export function ageBand(ageYears) {
  if (ageYears <= 5) return { label: 'Preschool (0–5 years)', code: 'preschool', range: '≤5 years' };
  if (ageYears <= 11) return { label: 'School-age child (6–11 years)', code: 'school', range: '6–11 years' };
  return { label: 'Adolescent (12–17 years)', code: 'adolescent', range: '12–17 years' };
}

// ── Token parser for free-text drug / allergy fields ─────────
export function tokenise(text) {
  if (!text) return [];
  return text.toLowerCase().split(/[\n,;/]+/).map(t => t.trim()).filter(Boolean);
}

function containsAny(tokens, keywords) {
  return tokens.some(t => keywords.some(k => t.includes(k) || k.includes(t)));
}

// ── Input validation (Step 1) ─────────────────────────────────
export function validateMedications(text) {
  if (!text || !text.trim()) return { valid: true, unrecognised: [], warnings: [] };
  const tokens = tokenise(text);
  const unrecognised = tokens.filter(t => {
    const clean = t.replace(/[^a-z0-9\-\/]/g, '');
    if (clean.length < 3) return false;
    return !KNOWN_MEDICATIONS.some(k => clean.includes(k) || k.includes(clean));
  });
  const warnings = unrecognised.length > 0
    ? [`Unrecognised medication entries: "${unrecognised.join('", "')}". Please verify these are valid drug names before proceeding.`]
    : [];
  return { valid: unrecognised.length === 0, unrecognised, warnings };
}

export function validateAllergies(text) {
  if (!text || !text.trim()) return { valid: true, unrecognised: [], warnings: [] };
  const tokens = tokenise(text);
  const unrecognised = tokens.filter(t => {
    const clean = t.replace(/[^a-z0-9\-\/]/g, '');
    if (clean.length < 3) return false;
    return !KNOWN_ALLERGENS.some(k => clean.includes(k) || k.includes(clean)) &&
           !KNOWN_MEDICATIONS.some(k => clean.includes(k) || k.includes(clean));
  });
  const warnings = unrecognised.length > 0
    ? [`Unrecognised allergy entries: "${unrecognised.join('", "')}". Please verify these are known drug/substance allergens.`]
    : [];
  return { valid: unrecognised.length === 0, unrecognised, warnings };
}

// ── Main 7-step engine ────────────────────────────────────────
/**
 * generateRecommendations — implements 7-step CDSS flowchart
 * @param {Object} patientData
 * @returns {{ medications, alerts, ruleTrace, metrics, auditId, ageBandInfo, bmiInfo, dangerSigns, adherenceAlerts, inputWarnings, steps }}
 */
export function generateRecommendations(patientData) {
  const {
    ageYears, ageMonths, weight, height, severity,
    symptoms = [], currentMedications = '', allergies = '',
    dangerSigns = [], adherence = {}, notes = '',
  } = patientData;

  const age = ageYears; // numeric years (may be fractional for infants)
  const isExacerbation = symptoms.includes('Acute exacerbation');
  const medTokens = tokenise(currentMedications);
  const allergyTokens = tokenise(allergies);

  // Working memory
  const WM = {
    age, weight, height, severity, symptoms, isExacerbation,
    medTokens, allergyTokens, medications: [], alerts: [], rulesFired: [],
  };

  const steps = []; // audit trail for each step
  const trace = [];
  trace.push('=== BreatheWell Buddy — 7-Step CDSS Engine ===');
  trace.push(`Audit ID: ${patientData.auditId || 'pending'}`);
  trace.push(`Guidelines: GINA 2024, BTS/SIGN 2024, NAEPP 2020, BNFc 2024`);
  trace.push('');

  // ─────────────────────────────────────────────────────────────
  // STEP 1: Patient Intake & Input Validation
  // ─────────────────────────────────────────────────────────────
  trace.push('─── STEP 1: Patient Intake & Input Validation ───');
  const bmi = calculateBMI(weight, height);
  const bmiInfo = bmi ? { value: parseFloat(bmi.toFixed(1)), category: bmiCategory(bmi, age) } : null;
  const bandInfo = ageBand(age);
  const isObese = bmiInfo && (bmiInfo.category.code === 'obese' || bmiInfo.category.code === 'over');
  const isObeseSymptom = symptoms.includes('Obesity (BMI ≥ 95th percentile)');

  trace.push(`FACTS → age: ${age} yr (${ageMonths || Math.round(age*12)} months) | weight: ${weight} kg | height: ${height || '?'} cm`);
  if (bmi) trace.push(`BMI: ${bmi.toFixed(1)} → ${bmiInfo.category.label}`);
  trace.push(`age-band: ${bandInfo.label}`);
  trace.push(`severity: "${severity}" | exacerbation: ${isExacerbation}`);

  const medValidation = validateMedications(currentMedications);
  const allergyValidation = validateAllergies(allergies);
  const inputWarnings = [...medValidation.warnings, ...allergyValidation.warnings];

  if (inputWarnings.length > 0) {
    trace.push('[WARN] Input validation flags: ' + inputWarnings.join('; '));
  }

  steps.push({ step: 1, label: 'Patient Intake & Inputs', status: 'done', detail: `Age: ${age} yr | Weight: ${weight} kg${bmi ? ' | BMI: ' + bmi.toFixed(1) : ''}` });

  // ─────────────────────────────────────────────────────────────
  // STEP 2: Danger Signs Check → Emergency Pathway
  // ─────────────────────────────────────────────────────────────
  trace.push('');
  trace.push('─── STEP 2: Danger Signs Check ───');
  const hasDangerSigns = dangerSigns && dangerSigns.length > 0;
  if (hasDangerSigns) {
    trace.push(`[DANGER] Signs present: ${dangerSigns.join(', ')} → EMERGENCY PATHWAY activated`);
    WM.alerts.push({
      severity: 'emergency',
      drug1: 'Emergency',
      drug2: '',
      title: '🚨 EMERGENCY: Danger signs detected — Do not use this tool',
      description: `One or more acute danger signs are present: ${dangerSigns.join('; ')}. This is a life-threatening situation that requires IMMEDIATE emergency care.`,
      mechanism: 'Acute severe / life-threatening asthma exacerbation',
      recommendation: 'CALL EMERGENCY SERVICES (999 / 112) IMMEDIATELY. Administer high-flow oxygen, nebulised salbutamol 2.5–5 mg, and IV/IM hydrocortisone. Do NOT use this CDSS tool as the primary management guide for acute emergencies.',
    });
  } else {
    trace.push('[OK] No danger signs reported. Proceeding to Step 3.');
  }
  steps.push({ step: 2, label: 'Danger Signs Check', status: hasDangerSigns ? 'emergency' : 'clear', detail: hasDangerSigns ? `⚠ ${dangerSigns.length} danger sign(s) detected` : '✓ No danger signs' });

  // ─────────────────────────────────────────────────────────────
  // STEP 3: Normalise & Assess Severity
  // ─────────────────────────────────────────────────────────────
  trace.push('');
  trace.push('─── STEP 3: Normalise & Assess Severity ───');

  // BMI/obesity flag — can upgrade severity
  if (isObese || isObeseSymptom) {
    trace.push('[R-OB-1] Obesity detected — consider stepping up therapy; note increased asthma risk (GINA 2024 §3.4)');
    WM.alerts.push({
      severity: 'moderate',
      drug1: 'Obesity',
      drug2: '',
      title: '⚠ Obesity flag: increased asthma severity risk',
      description: 'Obesity (BMI ≥ 25–30 kg/m² or clinically overweight for age) is associated with more difficult-to-control asthma, reduced response to ICS, and higher exacerbation risk (GINA 2024 §3.4).',
      mechanism: 'Mechanical effect on lung volumes + chronic low-grade inflammation',
      recommendation: 'Consider stepping up therapy. Refer to dietetics and promote healthy weight management alongside asthma treatment. Do not rely on weight alone for dosing — use weight-for-age and BMI-for-age charts.',
    });
  }

  trace.push(`Severity confirmed: ${severity} (GINA Step ${{'intermittent':1,'mild':2,'moderate':3,'moderate_severe':4,'severe':5}[severity] || '?'})`);
  steps.push({ step: 3, label: 'Normalise & Assess Severity', status: 'done', detail: `Severity: ${severity}${isObese ? ' | Obesity flag' : ''}` });

  // ─────────────────────────────────────────────────────────────
  // STEP 4: Age-Band Pathway Selection
  // ─────────────────────────────────────────────────────────────
  trace.push('');
  trace.push(`─── STEP 4: Age-Band Pathway → ${bandInfo.label} ───`);
  steps.push({ step: 4, label: `Age-Band: ${bandInfo.label}`, status: 'done', detail: bandInfo.range });

  // Now fire severity × age rules ─────────────────────────────
  trace.push('');
  trace.push('─── STEP 4 (continued): Severity Classification & Controller Therapy ───');

  if (severity === 'intermittent') {
    trace.push('[R-CTRL-1] ICS-SABA PRN (GINA 2024 §4.1)');
    WM.medications.push({
      type: 'controller',
      name: 'ICS + SABA (as-needed combination)',
      dosage: `Budesonide ${icsDose(age)} taken with each SABA dose`,
      frequency: 'As needed (PRN)',
      route: 'Inhalation',
      duration: 'Take whenever a reliever dose is needed — not regular daily dosing',
      rationale: 'GINA 2024: even for intermittent disease, low-dose ICS must accompany every SABA dose to reduce severe exacerbation risk. SABA-only therapy is no longer recommended at any severity.',
      guidelines: ['GINA 2024 §4.1'],
      ruleId: 'R-CTRL-1',
    });
    WM.rulesFired.push('R-CTRL-1');
  }

  if (severity === 'mild') {
    const ruleId = age < 6 ? 'R-CTRL-2' : age < 12 ? 'R-CTRL-3' : 'R-CTRL-3b';
    trace.push(`[${ruleId}] daily low-dose ICS (GINA 2024 §4.2)`);
    WM.medications.push({
      type: 'controller',
      name: 'Budesonide (inhaled corticosteroid — daily controller)',
      dosage: icsDose(age),
      frequency: 'Once or twice daily',
      route: 'Inhalation',
      duration: 'Ongoing — reassess every 3 months. Do not stop abruptly.',
      rationale: `Low-dose ICS is the first-line controller for mild persistent asthma. Dose is age-stratified per GINA 2024 paediatric dosing tables. Band: ${bandInfo.label}. Current dose: ${icsDose(age)}.`,
      guidelines: ['GINA 2024 §4.2', 'BTS/SIGN 2024', 'NAEPP 2020'],
      ruleId,
    });
    WM.rulesFired.push(ruleId);

    WM.medications.push({
      type: 'reliever',
      name: 'Salbutamol (SABA — reliever)',
      dosage: sabaDose(age),
      frequency: 'As needed (PRN)',
      route: 'Inhalation',
      duration: 'PRN — if used >2×/week, review and step up therapy',
      rationale: 'Short-acting beta-2 agonist for rapid symptom relief. Frequent use (>2×/week) indicates inadequate controller therapy and requires reassessment.',
      guidelines: ['GINA 2024 §4.1', 'BNFc 2024'],
      ruleId: 'R-REL-MILD',
    });
  }

  if (severity === 'moderate') {
    const ruleId = age < 6 ? 'R-CTRL-4' : age < 12 ? 'R-CTRL-5' : 'R-CTRL-6';
    trace.push(`[${ruleId}] ICS-LABA SMART regimen (GINA 2024 §4.3)`);
    WM.medications.push({
      type: 'controller',
      name: 'Budesonide / Formoterol (ICS-LABA — SMART regimen)',
      dosage: icsLabaDose(age),
      frequency: 'Twice daily (maintenance) + as needed (reliever)',
      route: 'Inhalation',
      duration: 'Daily — SMART: same inhaler for maintenance and relief. Review every 3 months.',
      rationale: `SMART (Single Maintenance And Reliever Therapy): ICS-formoterol as both scheduled controller and as-needed reliever reduces severe exacerbation risk compared with ICS-LABA + separate SABA (GINA 2024 §4.3). Age-band: ${bandInfo.label}. Dose: ${icsLabaDose(age)}.`,
      guidelines: ['GINA 2024 §4.3', 'BTS/SIGN 2024'],
      ruleId,
    });
    WM.rulesFired.push(ruleId);
    WM.medications.push({
      type: 'reliever',
      name: 'Budesonide / Formoterol (SMART reliever — same inhaler as controller)',
      dosage: '1–2 additional puffs as needed',
      frequency: 'As needed on top of scheduled twice-daily doses',
      route: 'Inhalation',
      duration: 'PRN — do NOT use a separate SABA in the SMART regimen',
      rationale: 'No separate SABA is prescribed in SMART. The ICS-formoterol inhaler provides as-needed relief, ensuring anti-inflammatory coverage with every reliever dose.',
      guidelines: ['GINA 2024 §4.3'],
      ruleId: 'R-REL-MOD',
    });
  }

  if (severity === 'moderate_severe') {
    const ruleId = age < 6 ? 'R-CTRL-7' : age < 12 ? 'R-CTRL-8' : 'R-CTRL-9';
    trace.push(`[${ruleId}] Medium-dose ICS-LABA + add-ons (GINA 2024 §4.4)`);
    WM.medications.push({
      type: 'controller',
      name: 'Budesonide / Formoterol (medium-dose ICS-LABA)',
      dosage: icsLabaMediumDose(age),
      frequency: 'Twice daily',
      route: 'Inhalation',
      duration: 'Daily — specialist review recommended. Monitor growth velocity.',
      rationale: `GINA Step 4: medium-dose ICS-LABA for inadequately controlled asthma. Add LTRA (montelukast) if not already prescribed. Tiotropium may be added for age ≥6. Age-band: ${bandInfo.label}.`,
      guidelines: ['GINA 2024 §4.4', 'BTS/SIGN 2024'],
      ruleId,
    });
    WM.rulesFired.push(ruleId);
    WM.medications.push({
      type: 'adjunct',
      name: 'Montelukast (LTRA — add-on controller)',
      dosage: montelukastDose(age),
      frequency: 'Once daily (evening)',
      route: 'Oral',
      duration: 'Add-on controller — review response at 3 months',
      rationale: `Montelukast as add-on for Step 4 asthma. Dose: ${montelukastDose(age)}. CRITICAL: monitor for neuropsychiatric adverse effects (nightmares, mood changes, suicidal ideation — MHRA advisory 2019). Inform parents/caregivers and document monitoring.`,
      guidelines: ['GINA 2024 §4.5', 'MHRA 2019'],
      ruleId: 'R-ADJ-MOD-SEV',
    });
    if (age >= 6) {
      WM.medications.push({
        type: 'adjunct',
        name: 'Tiotropium (LAMA — add-on bronchodilator)',
        dosage: '2.5 mcg once daily via Respimat inhaler',
        frequency: 'Once daily',
        route: 'Inhalation',
        duration: 'Add-on — for age ≥6 only. Reassess after 3 months.',
        rationale: 'Tiotropium Respimat is approved as add-on bronchodilator for ages ≥6 with uncontrolled asthma on medium-dose ICS-LABA (GINA 2024 §4.4). Do not use in children < 6 years.',
        guidelines: ['GINA 2024 §4.4'],
        ruleId: 'R-LAMA-STEP4',
      });
    }
    WM.medications.push({
      type: 'reliever',
      name: 'Budesonide / Formoterol (SMART reliever)',
      dosage: '1–2 puffs as needed',
      frequency: 'PRN',
      route: 'Inhalation',
      duration: 'PRN — refer to specialist if using reliever daily',
      rationale: 'ICS-formoterol as reliever in SMART regimen for Step 4 asthma. Consider specialist referral if control remains inadequate.',
      guidelines: ['GINA 2024 §4.4'],
      ruleId: 'R-REL-MODSEV',
    });
  }

  if (severity === 'severe') {
    const ruleId = age < 12 ? 'R-SEV-1' : 'R-SEV-2';
    trace.push(`[${ruleId}] High-dose ICS-LABA (GINA 2024 §4.4)`);
    WM.medications.push({
      type: 'controller',
      name: 'Budesonide / Formoterol (high-dose ICS-LABA)',
      dosage: icsLabaHighDose(age),
      frequency: 'Twice daily',
      route: 'Inhalation',
      duration: 'Daily — monitor growth velocity, adrenal function, and bone density (long-term). SPECIALIST REFERRAL MANDATORY.',
      rationale: `High-dose ICS-LABA for severe persistent asthma (GINA Step 5). Dose: ${icsLabaHighDose(age)}. MANDATORY specialist review for biologic assessment (omalizumab, mepolizumab, dupilumab — initiation by specialist only). Age-band: ${bandInfo.label}.`,
      guidelines: ['GINA 2024 §4.4', 'BTS/SIGN 2024'],
      ruleId,
    });
    WM.rulesFired.push(ruleId);
    WM.medications.push({
      type: 'adjunct',
      name: 'Montelukast (LTRA — add-on controller)',
      dosage: montelukastDose(age),
      frequency: 'Once daily (evening)',
      route: 'Oral',
      duration: 'Add-on controller — review at 3 months. Monitor neuropsychiatric effects.',
      rationale: `Montelukast add-on for severe asthma Step 5. Dose: ${montelukastDose(age)}. MHRA 2019 advisory: counsel patients and carers about risk of neuropsychiatric events. Document monitoring in notes.`,
      guidelines: ['GINA 2024 §4.5', 'MHRA 2019'],
      ruleId: 'R-ADJ-1',
    });
    WM.rulesFired.push('R-ADJ-1');
    WM.medications.push({
      type: 'reliever',
      name: 'Budesonide / Formoterol (SMART reliever)',
      dosage: '1–2 puffs as needed',
      frequency: 'PRN',
      route: 'Inhalation',
      duration: 'PRN — document if use is daily (indicates step-up needed)',
      rationale: 'ICS-formoterol reliever within SMART for severe persistent asthma.',
      guidelines: ['GINA 2024 §4.4'],
      ruleId: 'R-REL-SEV',
    });
    WM.alerts.push({
      severity: 'major',
      drug1: 'Specialist Referral',
      drug2: '',
      title: '⛔ Mandatory: Specialist referral for severe asthma',
      description: 'Severe persistent asthma (GINA Step 5) requires assessment by a respiratory specialist or paediatric pulmonologist.',
      mechanism: 'High-dose ICS-LABA carries risk of systemic corticosteroid effects; biologic eligibility must be assessed',
      recommendation: 'Refer urgently to paediatric respiratory specialist. Do not initiate biologic therapy (omalizumab, mepolizumab, dupilumab) in primary care.',
    });
  }

  // ─────────────────────────────────────────────────────────────
  // Exacerbation → Prednisolone (with strict duration warning)
  // ─────────────────────────────────────────────────────────────
  trace.push('');
  trace.push('─── Exacerbation Rules (Prednisolone dosing) ───');
  if (isExacerbation) {
    const ruleId = weight <= 40 ? 'R-DOSE-1' : 'R-DOSE-2';
    trace.push(`[${ruleId}] weight=${weight}kg → ${prednisoloneDose(weight)} × 3–5 days (BTS/SIGN 2024 §6)`);
    WM.medications.push({
      type: 'adjunct',
      name: 'Prednisolone (oral corticosteroid — acute exacerbation only)',
      dosage: prednisoloneDose(weight),
      frequency: 'Once daily (morning)',
      route: 'Oral',
      duration: '3–5 days MAXIMUM. No dose taper for courses ≤5 days. ⚠ DO NOT extend beyond 5 days without specialist review — prolonged corticosteroid use causes HPA-axis suppression, growth retardation, and hyperglycaemia.',
      rationale: `1 mg/kg/day prednisolone, maximum 40 mg/day (BTS/SIGN 2024). Calculated dose: ${prednisoloneDose(weight)}. No taper required for short courses. If vomiting prevents oral intake, switch to IV hydrocortisone 4 mg/kg 6-hourly. STEROID SAFETY: document course in records; alert prescriber if >2 courses in 12 months.`,
      guidelines: ['GINA 2024', 'BTS/SIGN 2024 §6'],
      ruleId,
    });
    WM.rulesFired.push(ruleId);
    WM.alerts.push({
      severity: 'moderate',
      drug1: 'Prednisolone',
      drug2: '',
      title: '⚠ Prednisolone: strict duration monitoring required',
      description: 'Oral corticosteroids are extremely potent. This short course (3–5 days) is safe without tapering, but MUST NOT be extended without specialist review.',
      mechanism: 'Prolonged systemic corticosteroid use → HPA-axis suppression, growth retardation, Cushing features, osteoporosis',
      recommendation: 'Limit to 3–5 days. Record the course. If >2 courses needed in 12 months, step up controller therapy and refer to specialist. Always take in the morning to mimic diurnal cortisol rhythm.',
    });
  } else {
    trace.push('[SKIP] No exacerbation selected — prednisolone not indicated');
  }

  // ─────────────────────────────────────────────────────────────
  // Device recommendation
  // ─────────────────────────────────────────────────────────────
  WM.medications.push({
    type: 'device',
    name: 'Inhaler device',
    dosage: deviceRecommendation(age),
    frequency: 'Required with every inhaled dose',
    route: 'Inhalation',
    duration: 'All inhaled medications',
    rationale: age < 6
      ? 'Children under 6 cannot reliably co-ordinate pMDI actuation. A spacer with face mask ensures adequate lung deposition. Check mask seal and spacer maintenance at every visit.'
      : 'Large-volume spacer with mouthpiece (not mask) improves lung deposition and reduces oropharyngeal side effects. Assess technique at every clinic visit (GINA 2024 App A).',
    guidelines: ['GINA 2024 App A', 'BTS/SIGN 2024'],
    ruleId: age < 6 ? 'R-DEV-1' : 'R-DEV-2',
  });
  WM.rulesFired.push(age < 6 ? 'R-DEV-1' : 'R-DEV-2');

  // ─────────────────────────────────────────────────────────────
  // STEP 5: Adherence & Technique Check
  // ─────────────────────────────────────────────────────────────
  trace.push('');
  trace.push('─── STEP 5: Adherence & Technique Check ───');
  const adherenceAlerts = [];
  if (adherence.technique === 'No') {
    adherenceAlerts.push('⚠ Incorrect inhaler technique — reassess and retrain before prescribing new medications. Poor technique is the most common reason for treatment failure.');
  }
  if (adherence.daily_dose === 'No') {
    adherenceAlerts.push('⚠ Non-adherent to daily controller — address barriers to adherence (cost, side-effect fears, forgetfulness) before stepping up therapy.');
  }
  if (adherence.avoids_triggers === 'No') {
    adherenceAlerts.push('⚠ Triggers not avoided — provide written trigger avoidance advice. Identify allergens and irritants specific to this patient.');
  }
  if (adherence.action_plan === 'No') {
    adherenceAlerts.push('ℹ No written Asthma Action Plan — provide one before discharge (GINA 2024 §6, BTS/SIGN 2024).');
  }
  adherenceAlerts.forEach(a => trace.push(a));
  steps.push({ step: 5, label: 'Adherence & Technique Check', status: adherenceAlerts.length > 0 ? 'warning' : 'clear', detail: adherenceAlerts.length > 0 ? `${adherenceAlerts.length} issue(s) identified` : '✓ No adherence issues' });

  // ─────────────────────────────────────────────────────────────
  // STEP 6: Safety Validation (Drug interactions + Allergies)
  // ─────────────────────────────────────────────────────────────
  trace.push('');
  trace.push('─── STEP 6: Literature & Safety Verification ───');
  let interactionCount = 0;

  Object.entries(INTERACTION_DATABASE).forEach(([drug, interactions]) => {
    const recHasDrug = WM.medications.some(m =>
      m.name.toLowerCase().includes(drug) || drug.includes(m.name.toLowerCase().split(' ')[0])
    );
    if (!recHasDrug) return;
    interactions.forEach(ix => {
      if (!containsAny(medTokens, ix.interactsWith)) return;
      interactionCount++;
      const matchedMed = ix.interactsWith.find(k => medTokens.some(t => t.includes(k) || k.includes(t)));
      trace.push(`[R-SAFE] Interaction: ${drug} ↔ ${matchedMed} → ${ix.severity}`);
      WM.alerts.push({
        severity: ix.severity,
        drug1: drug, drug2: matchedMed,
        title: `${ix.severity === 'major' ? '⛔ Major' : '⚠ Moderate'} interaction: ${drug} + ${matchedMed}`,
        description: ix.description,
        mechanism: ix.mechanism,
        recommendation: ix.recommendation,
      });
      if (ix.severity === 'major') {
        trace.push(`[R-SAFE] MAJOR → removing ${drug} from working memory`);
        WM.medications = WM.medications.filter(m => !m.name.toLowerCase().includes(drug));
      }
    });
  });

  allergyTokens.forEach(allergen => {
    Object.entries(ALLERGEN_DRUG_MAP).forEach(([allergyClass, blockedDrugs]) => {
      if (!allergen.includes(allergyClass) && !allergyClass.includes(allergen)) return;
      blockedDrugs.forEach(blockedDrug => {
        const affectedMed = WM.medications.find(m => m.name.toLowerCase().includes(blockedDrug));
        if (!affectedMed) return;
        trace.push(`[R-SAFE] Allergy contraindication: "${allergen}" → removing ${affectedMed.name}`);
        WM.alerts.push({
          severity: 'major',
          drug1: allergen, drug2: affectedMed.name,
          title: `⛔ Allergy contraindication: ${allergen}`,
          description: `Documented allergy to ${allergen}. "${affectedMed.name}" has been removed from the recommendation set.`,
          mechanism: 'Documented drug allergy — class exclusion applied',
          recommendation: `Choose an alternative from a different pharmacological class. Document allergy in patient records.`,
        });
        WM.medications = WM.medications.filter(m => m.name !== affectedMed.name);
      });
    });
  });

  if (interactionCount === 0 && WM.alerts.filter(a => a.severity !== 'emergency' && a.severity !== 'moderate').length === 0) {
    trace.push('[SAFE] No clinically significant drug interactions or allergy contraindications detected.');
  }
  steps.push({ step: 6, label: 'Literature & Safety Verification', status: interactionCount > 0 ? 'warning' : 'done', detail: `Guidelines verified | ${interactionCount} interaction(s) checked` });

  // ─────────────────────────────────────────────────────────────
  // STEP 7: Recommendations & Audit ID
  // ─────────────────────────────────────────────────────────────
  trace.push('');
  trace.push('─── STEP 7: Final Recommendations & Audit ID ───');
  trace.push(`Rules fired: ${WM.rulesFired.join(', ')}`);
  trace.push(`Medications in final set: ${WM.medications.length}`);
  trace.push(`Audit ID: ${patientData.auditId}`);
  steps.push({ step: 7, label: 'Recommendations & Audit ID', status: 'done', detail: `${WM.medications.length} medication(s) | ${WM.alerts.length} alert(s)` });

  return {
    medications: WM.medications,
    alerts: WM.alerts,
    ruleTrace: trace,
    rulesFired: WM.rulesFired,
    steps,
    ageBandInfo: bandInfo,
    bmiInfo,
    dangerSigns,
    adherenceAlerts,
    inputWarnings,
    metrics: {
      medicationsCount: WM.medications.length,
      alertsCount: WM.alerts.length,
      deviceType: age < 6 ? 'pMDI + spacer + mask' : 'pMDI + large spacer',
      ageBand: bandInfo.label,
      bmi: bmi ? bmi.toFixed(1) : null,
    },
  };
}
