// ============================================================
// BreatheWell Buddy — Asthma Knowledge Base
// Sources: GINA 2024, BTS/SIGN 2024, NAEPP 2020, BNFc 2024
// ============================================================

export const GINA_STEPS = [
  {
    step: 1,
    severity: 'Intermittent',
    controller: 'Low-dose ICS taken whenever SABA is taken (GINA 2024 — ICS-SABA as needed)',
    reliever: 'ICS-SABA PRN or ICS-formoterol PRN',
    notes: 'SABA-only no longer recommended even for intermittent disease (GINA 2024 update).',
    color: '#E1F5EE', textColor: '#085041', badge: '#1D9E75',
  },
  {
    step: 2,
    severity: 'Mild persistent',
    controller: 'Low-dose ICS daily (budesonide 100–400 mcg/day by age band)',
    reliever: 'ICS-SABA PRN',
    notes: 'LTRA (montelukast) is an alternative for patients unable to use ICS.',
    color: '#E6F1FB', textColor: '#042C53', badge: '#378ADD',
  },
  {
    step: 3,
    severity: 'Moderate persistent',
    controller: 'Low-dose ICS-LABA — SMART regimen (ICS-formoterol as both controller and reliever)',
    reliever: 'ICS-formoterol PRN (same inhaler — SMART)',
    notes: 'SMART reduces exacerbation risk vs ICS-LABA + separate SABA.',
    color: '#FAEEDA', textColor: '#412402', badge: '#BA7517',
  },
  {
    step: 4,
    severity: 'Moderate–Severe',
    controller: 'Medium-dose ICS-LABA + consider LTRA add-on or tiotropium (age ≥6)',
    reliever: 'ICS-formoterol (SMART)',
    notes: 'Consider specialist referral if uncontrolled on Step 4.',
    color: '#FDE8D0', textColor: '#5C2E00', badge: '#D4700A',
  },
  {
    step: 5,
    severity: 'Severe persistent',
    controller: 'High-dose ICS-LABA ± LTRA ± add-on tiotropium; refer for biologic assessment',
    reliever: 'ICS-formoterol (SMART)',
    notes: 'Biologic agents (omalizumab, mepolizumab, dupilumab) require specialist initiation.',
    color: '#FCEBEB', textColor: '#501313', badge: '#A32D2D',
  },
];

export const DRUG_CLASSES = [
  { name: 'ICS', examples: 'Budesonide, Fluticasone, Beclometasone', role: 'First-line controller — anti-inflammatory', risks: 'Oral candidiasis, growth velocity suppression at high doses', source: 'GINA 2024 §4', url: 'https://ginasthma.org/reports/' },
  { name: 'ICS-LABA', examples: 'Budesonide/Formoterol, Fluticasone/Salmeterol', role: 'Add-on controller (never LABA monotherapy)', risks: 'LABA monotherapy mortality risk (FDA black-box warning)', source: 'GINA 2024 §4.3', url: 'https://ginasthma.org/reports/' },
  { name: 'SABA', examples: 'Salbutamol, Terbutaline', role: 'Rapid reliever — bronchodilation', risks: 'Tachycardia, tremor; masks inflammation if used alone', source: 'GINA 2024 §4.1', url: 'https://ginasthma.org/reports/' },
  { name: 'LTRA', examples: 'Montelukast', role: 'Oral controller / add-on', risks: 'Neuropsychiatric adverse effects (MHRA 2019 advisory)', source: 'GINA 2024 §4.5', url: 'https://ginasthma.org/reports/' },
  { name: 'Oral CS', examples: 'Prednisolone', role: 'Acute exacerbation rescue — short course only', risks: 'HPA-axis suppression, hyperglycaemia, growth suppression with prolonged use. MAX 5-day course without specialist review.', source: 'BTS/SIGN 2024 §6', url: 'https://www.sign.ac.uk/our-guidelines/british-guideline-on-the-management-of-asthma/' },
  { name: 'LAMA', examples: 'Tiotropium (Respimat)', role: 'Add-on bronchodilator (age ≥6, Step 4–5)', risks: 'Dry mouth, urinary retention (uncommon in children)', source: 'GINA 2024 §4.4', url: 'https://ginasthma.org/reports/' },
];

export const INTERACTION_DATABASE = {
  salbutamol: [
    { interactsWith: ['beta-blocker','propranolol','atenolol','metoprolol','bisoprolol'], severity: 'moderate', description: 'Beta-blockers competitively antagonise beta-2 receptors, reducing bronchodilator efficacy of salbutamol.', mechanism: 'Competitive antagonism at beta-2 adrenoreceptors', recommendation: 'Monitor respiratory status closely. Consider cardioselective beta-blocker (e.g. bisoprolol) if essential. Discuss with cardiology.' },
    { interactsWith: ['digoxin'], severity: 'moderate', description: 'Salbutamol-induced hypokalaemia may potentiate digoxin toxicity.', mechanism: 'Beta-2 agonism causes intracellular K+ shift → hypokalaemia', recommendation: 'Monitor serum potassium and digoxin levels. Use lowest effective salbutamol dose.' },
    { interactsWith: ['tricyclic','amitriptyline','imipramine','nortriptyline'], severity: 'moderate', description: 'Additive cardiovascular effects; risk of arrhythmia with concurrent sympathomimetic and TCA.', mechanism: 'Additive adrenergic effects on cardiac conduction', recommendation: 'Use with caution; monitor heart rate and ECG if clinically indicated.' },
  ],
  prednisolone: [
    { interactsWith: ['live vaccine','mmr','varicella','bcg','rotavirus'], severity: 'major', description: 'Systemic corticosteroids cause immunosuppression. Live vaccines may cause disseminated infection or vaccine failure.', mechanism: 'T-cell suppression and impaired antibody response', recommendation: 'Avoid all live vaccines during systemic corticosteroid therapy and for 3 months after cessation.' },
    { interactsWith: ['nsaid','ibuprofen','aspirin','naproxen','diclofenac'], severity: 'major', description: 'Combined corticosteroid and NSAID use markedly increases risk of GI haemorrhage and peptic ulceration.', mechanism: 'Synergistic prostaglandin inhibition → GI mucosal damage', recommendation: 'Avoid concurrent NSAIDs. Use paracetamol for analgesia. Add PPI (e.g. omeprazole) if co-administration unavoidable.' },
    { interactsWith: ['warfarin','acenocoumarol'], severity: 'moderate', description: 'Corticosteroids may enhance or reduce anticoagulant effect unpredictably.', mechanism: 'Altered hepatic metabolism of coumarin anticoagulants', recommendation: 'Monitor INR closely when starting or stopping prednisolone.' },
  ],
  formoterol: [
    { interactsWith: ['tricyclic','amitriptyline','imipramine'], severity: 'moderate', description: 'Additive QT prolongation risk with tricyclic antidepressants and LABA.', mechanism: 'Additive cardiac ion-channel effects → prolonged QTc', recommendation: 'Obtain baseline ECG; avoid in patients with known QT abnormalities.' },
  ],
  theophylline: [
    { interactsWith: ['erythromycin','clarithromycin','azithromycin'], severity: 'major', description: 'Macrolide antibiotics inhibit CYP1A2 and CYP3A4, raising theophylline plasma levels to potentially toxic range (nausea, seizures, arrhythmia).', mechanism: 'CYP1A2 / CYP3A4 inhibition → reduced theophylline clearance', recommendation: 'Avoid combination. If unavoidable, halve theophylline dose and monitor serum level closely.' },
    { interactsWith: ['ciprofloxacin','enoxacin'], severity: 'major', description: 'Fluoroquinolones inhibit CYP1A2, raising theophylline levels significantly.', mechanism: 'CYP1A2 inhibition', recommendation: 'Avoid. Choose alternative antibiotic. If unavoidable, reduce theophylline and monitor level.' },
  ],
  montelukast: [
    { interactsWith: ['phenobarbital','phenytoin','rifampicin'], severity: 'moderate', description: 'Enzyme inducers accelerate montelukast metabolism, reducing plasma levels and potentially diminishing asthma control.', mechanism: 'CYP2C8 induction → increased montelukast clearance', recommendation: 'Monitor asthma control carefully; consider dose adjustment or alternative controller.' },
  ],
};

export const ALLERGEN_DRUG_MAP = {
  penicillin: ['penicillin','amoxicillin','ampicillin','co-amoxiclav','flucloxacillin'],
  aspirin: ['aspirin','nsaid','ibuprofen','naproxen','diclofenac','montelukast'],
  sulfonamide: ['sulfonamide','sulpha','sulfa','trimethoprim-sulfamethoxazole','co-trimoxazole'],
  latex: ['latex'],
  egg: ['influenza vaccine','yellow fever vaccine'],
  nuts: ['peanut oil','arachis oil'],
};

export const DOSING_EQUATIONS = [
  { drug: 'Prednisolone (acute exacerbation)', equation: '1 mg per kg body weight per day, maximum 40 mg/day', source: 'BTS/SIGN 2024 §6', notes: '1 mg/kg/day, max 40 mg. No taper needed for ≤5 days. MUST NOT exceed 5 days without specialist review due to HPA-axis suppression risk.', url: 'https://www.sign.ac.uk/our-guidelines/british-guideline-on-the-management-of-asthma/' },
  { drug: 'Budesonide ICS — low dose (age <6 yr)', equation: '100–200 mcg/day', source: 'GINA 2024', notes: 'Via pMDI + spacer + face mask.' },
  { drug: 'Budesonide ICS — low dose (age 6–11 yr)', equation: '200–400 mcg/day', source: 'GINA 2024', notes: 'Via large-volume spacer (mouthpiece).' },
  { drug: 'Budesonide ICS — medium dose (age ≥12 yr)', equation: '400–800 mcg/day', source: 'GINA 2024', notes: 'pMDI or DPI with good inhaler technique.' },
  { drug: 'Salbutamol SABA (age <2 yr)', equation: '100 mcg (1 puff) via spacer + face mask', source: 'BNFc 2024', notes: 'Repeat every 20–30 min in acute setting.' },
  { drug: 'Salbutamol SABA (age 2–5 yr)', equation: '100–200 mcg via spacer + mask', source: 'BNFc 2024', notes: 'Max 10 puffs per acute episode.' },
  { drug: 'Salbutamol SABA (age 6–11 yr)', equation: '200–400 mcg via large-volume spacer', source: 'BNFc 2024', notes: 'Use mouthpiece (not mask) from age 6.' },
  { drug: 'Salbutamol SABA (age ≥12 yr)', equation: '400 mcg via large-volume spacer or pMDI', source: 'BNFc 2024', notes: 'Equivalent to 4 puffs of 100 mcg.' },
  { drug: 'Montelukast LTRA (age <6 yr)', equation: '4 mg once daily (evening) — oral granules', source: 'GINA 2024 §4.5', notes: 'Neuropsychiatric monitoring required.' },
  { drug: 'Montelukast LTRA (age 6–14 yr)', equation: '5 mg once daily (evening) — chewable tablet', source: 'GINA 2024 §4.5', notes: '' },
  { drug: 'Montelukast LTRA (age ≥15 yr)', equation: '10 mg once daily (evening) — tablet', source: 'GINA 2024 §4.5', notes: '' },
];

export const PRODUCTION_RULES = [
  { id: 'R-CTRL-1', lhs: 'severity = intermittent', rhs: 'ICS-SABA combination PRN (as-needed)', source: 'GINA 2024 §4.1', url: 'https://ginasthma.org/reports/' },
  { id: 'R-CTRL-2', lhs: 'severity = mild AND age < 6', rhs: 'Budesonide 100–200 mcg BD', source: 'GINA 2024 §4.2', url: 'https://ginasthma.org/reports/' },
  { id: 'R-CTRL-3', lhs: 'severity = mild AND 6 ≤ age < 12', rhs: 'Budesonide 200–400 mcg BD', source: 'GINA 2024 §4.2', url: 'https://ginasthma.org/reports/' },
  { id: 'R-CTRL-3b', lhs: 'severity = mild AND age ≥ 12', rhs: 'Budesonide 400–800 mcg BD', source: 'GINA 2024 §4.2', url: 'https://ginasthma.org/reports/' },
  { id: 'R-CTRL-4', lhs: 'severity = moderate AND age < 6', rhs: 'ICS-LABA 80/4.5 mcg BD (SMART)', source: 'GINA 2024 §4.3', url: 'https://ginasthma.org/reports/' },
  { id: 'R-CTRL-5', lhs: 'severity = moderate AND 6 ≤ age < 12', rhs: 'ICS-LABA 160/4.5 mcg BD (SMART)', source: 'GINA 2024 §4.3', url: 'https://ginasthma.org/reports/' },
  { id: 'R-CTRL-6', lhs: 'severity = moderate AND age ≥ 12', rhs: 'ICS-LABA 320/9 mcg BD (SMART)', source: 'GINA 2024 §4.3', url: 'https://ginasthma.org/reports/' },
  { id: 'R-CTRL-7', lhs: 'severity = moderate_severe AND age < 6', rhs: 'Medium ICS-LABA 80/4.5 mcg BD + LTRA', source: 'GINA 2024 §4.4', url: 'https://ginasthma.org/reports/' },
  { id: 'R-CTRL-8', lhs: 'severity = moderate_severe AND 6 ≤ age < 12', rhs: 'Medium ICS-LABA 160/4.5 mcg BD + LTRA + tiotropium', source: 'GINA 2024 §4.4', url: 'https://ginasthma.org/reports/' },
  { id: 'R-CTRL-9', lhs: 'severity = moderate_severe AND age ≥ 12', rhs: 'Medium ICS-LABA 320/9 mcg BD + LTRA + tiotropium', source: 'GINA 2024 §4.4', url: 'https://ginasthma.org/reports/' },
  { id: 'R-SEV-1', lhs: 'severity = severe AND age < 12', rhs: 'High-dose ICS-LABA 320/9 mcg BD', source: 'GINA 2024 §4.4', url: 'https://ginasthma.org/reports/' },
  { id: 'R-SEV-2', lhs: 'severity = severe AND age ≥ 12', rhs: 'High-dose ICS-LABA 640/18 mcg BD', source: 'GINA 2024 §4.4', url: 'https://ginasthma.org/reports/' },
  { id: 'R-ADJ-1', lhs: 'severity = severe OR severe_moderate', rhs: 'Add LTRA (montelukast) — dose by age', source: 'GINA 2024 §4.5', url: 'https://ginasthma.org/reports/' },
  { id: 'R-DOSE-1', lhs: 'exacerbation = true AND weight ≤ 40 kg', rhs: 'Prednisolone = round(1 × weight) mg OD × 3–5 days MAX', source: 'BTS/SIGN 2024 §6', url: 'https://www.sign.ac.uk/our-guidelines/british-guideline-on-the-management-of-asthma/' },
  { id: 'R-DOSE-2', lhs: 'exacerbation = true AND weight > 40 kg', rhs: 'Prednisolone = 40 mg OD × 3–5 days MAX', source: 'BTS/SIGN 2024 §6', url: 'https://www.sign.ac.uk/our-guidelines/british-guideline-on-the-management-of-asthma/' },
  { id: 'R-DEV-1', lhs: 'age < 6', rhs: 'Device = pMDI + spacer + face mask', source: 'GINA 2024 App A', url: 'https://ginasthma.org/reports/' },
  { id: 'R-DEV-2', lhs: 'age ≥ 6', rhs: 'Device = large-volume spacer (mouthpiece)', source: 'GINA 2024 App A', url: 'https://ginasthma.org/reports/' },
  { id: 'R-OB-1', lhs: 'BMI ≥ 95th percentile (obese)', rhs: 'Obesity increases asthma severity. Step up therapy; reinforce weight management.', source: 'GINA 2024 §3.4', url: 'https://ginasthma.org/reports/' },
  { id: 'R-SAFE-1', lhs: 'allergy contains aspirin/NSAID', rhs: 'Block NSAID adjuncts; flag LTRA caution', source: 'BNFc 2024', url: 'https://bnfc.nice.org.uk/' },
  { id: 'R-SAFE-2', lhs: 'currentMed contains beta-blocker', rhs: 'Warning: SABA bronchodilator effect reduced', source: 'BNFc 2024', url: 'https://bnfc.nice.org.uk/' },
  { id: 'R-SAFE-3', lhs: 'currentMed contains live vaccine', rhs: 'MAJOR: contraindicated with systemic CS', source: 'BNFc 2024', url: 'https://bnfc.nice.org.uk/' },
  { id: 'R-SAFE-4', lhs: 'currentMed contains macrolide AND theophylline recommended', rhs: 'MAJOR: theophylline toxicity risk — block', source: 'BNFc 2024', url: 'https://bnfc.nice.org.uk/' },
];

export const SYMPTOMS_LIST = [
  'Wheezing', 'Cough', 'Dyspnoea', 'Chest tightness',
  'Nocturnal awakenings', 'Exercise-induced symptoms', 'Acute exacerbation',
  'Allergic rhinitis', 'Eczema / atopy', 'Reduced activity tolerance',
  'Frequent respiratory infections', 'Obesity (BMI ≥ 95th percentile)',
];

export const DANGER_SIGNS = [
  { key: 'unable_speak', label: 'Unable to speak or feed due to breathlessness' },
  { key: 'cyanosis', label: 'Central cyanosis (blue lips / tongue)' },
  { key: 'silent_chest', label: 'Silent chest on auscultation' },
  { key: 'spo2_low', label: 'SpO₂ < 90% on room air' },
  { key: 'altered_consciousness', label: 'Altered consciousness or confusion' },
  { key: 'exhaustion', label: 'Exhaustion / poor respiratory effort' },
  { key: 'bradycardia', label: 'Bradycardia or hypotension' },
];

export const ADHERENCE_QUESTIONS = [
  { key: 'technique', label: 'Is the child using their inhaler correctly?', options: ['Yes','No','Unknown'] },
  { key: 'daily_dose', label: 'Is the child taking their daily preventer medicine?', options: ['Yes','No','Unknown'] },
  { key: 'avoids_triggers', label: 'Is the child avoiding their asthma triggers (dust, smoke, etc.)?', options: ['Yes','No','Unknown'] },
  { key: 'action_plan', label: 'Does the child have a written asthma action plan?', options: ['Yes','No'] },
];

export const SEVERITY_OPTIONS = [
  { key: 'intermittent', label: 'Intermittent', step: 1, desc: 'Symptoms ≤2 days/wk · No night awakenings · Normal FEV1 (≥80%)', color: 'green' },
  { key: 'mild', label: 'Mild persistent', step: 2, desc: '>2 days/wk but not daily · 1–2 nights/month · FEV1 ≥80%', color: 'blue' },
  { key: 'moderate', label: 'Moderate persistent', step: 3, desc: 'Daily symptoms · >1 night/wk · FEV1 60–80%', color: 'amber' },
  { key: 'moderate_severe', label: 'Moderate–Severe', step: 4, desc: 'Daily symptoms · Frequent nights · FEV1 <70% · Uncontrolled on Step 3', color: 'orange' },
  { key: 'severe', label: 'Severe persistent', step: 5, desc: 'Continuous symptoms · Nightly awakenings · FEV1 <60% · Daily limitation', color: 'red' },
];

// Known medications for input validation (to detect nonsensical input)
export const KNOWN_MEDICATIONS = [
  'salbutamol','albuterol','ventolin','terbutaline','bricanyl',
  'budesonide','pulmicort','fluticasone','flixotide','beclometasone','qvar','clenil',
  'salmeterol','formoterol','symbicort','seretide','fostair','relvar','braltus',
  'montelukast','singulair',
  'tiotropium','spiriva',
  'prednisolone','prednisone','dexamethasone','hydrocortisone',
  'omalizumab','xolair','mepolizumab','nucala','dupilumab','dupixent','benralizumab','tezepelumab',
  'theophylline','aminophylline',
  'ipratropium','atrovent',
  'propranolol','atenolol','metoprolol','bisoprolol','carvedilol',
  'digoxin','warfarin','aspirin','ibuprofen','naproxen','diclofenac',
  'amitriptyline','imipramine','nortriptyline',
  'erythromycin','clarithromycin','azithromycin',
  'ciprofloxacin','enoxacin',
  'phenobarbital','phenytoin','rifampicin',
  'mmr','varicella','bcg','rotavirus',
  'omeprazole','lansoprazole',
  'amoxicillin','penicillin','ampicillin','co-amoxiclav',
  'cetirizine','loratadine','fexofenadine','chlorphenamine',
  'paracetamol','acetaminophen',
  'magnesium sulphate','magnesium sulfate',
  'salmetol','none','nil','n/a','no','not applicable',
];

export const KNOWN_ALLERGENS = [
  'penicillin','amoxicillin','ampicillin','co-amoxiclav',
  'aspirin','ibuprofen','nsaid','naproxen','diclofenac',
  'sulfonamide','sulpha','sulfa',
  'latex','rubber',
  'egg','nuts','peanut','shellfish','fish','milk','soya',
  'cephalosporin','macrolide','erythromycin','azithromycin',
  'contrast','iodine',
  'codeine','morphine','opioid',
  'quinolone','ciprofloxacin',
  'tetracycline','doxycycline',
  'metronidazole','vancomycin',
  'none','nil','n/a','no','nkda','not applicable',
];
