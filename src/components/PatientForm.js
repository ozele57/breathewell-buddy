import React, { useState, useEffect } from 'react';
import { SYMPTOMS_LIST, SEVERITY_OPTIONS, DANGER_SIGNS, ADHERENCE_QUESTIONS, KNOWN_MEDICATIONS, KNOWN_ALLERGENS } from '../data/knowledgeBase';
import { generateAuditId } from '../utils/ruleEngine';
import styles from './PatientForm.module.css';

function MedSuggestions({ input, knownList, onSelect }) {
  if (!input || input.length < 2) return null;
  const last = input.split(/[\n,;]+/).pop().trim().toLowerCase();
  if (!last || last.length < 2) return null;
  const matches = knownList.filter(k => k.startsWith(last) || k.includes(last)).slice(0, 5);
  if (!matches.length) return null;
  return (
    <div className={styles.suggestions}>
      {matches.map(m => (
        <button key={m} type="button" className={styles.suggestionItem}
          onMouseDown={e => { e.preventDefault(); onSelect(m); }}>
          {m}
        </button>
      ))}
    </div>
  );
}

export default function PatientForm({ onSubmit }) {
  const [ageUnit, setAgeUnit] = useState('years'); // 'years' or 'months'
  const [form, setForm] = useState({
    patientId: '',
    ageInput: '',
    height: '',
    weight: '',
    sex: '',
    severity: '',
    symptoms: [],
    currentMedications: '',
    allergies: '',
    notes: '',
    dangerSigns: [],
    adherence: { technique: '', daily_dose: '', avoids_triggers: '', action_plan: '' },
  });
  const [errors, setErrors] = useState({});
  const [bmiDisplay, setBmiDisplay] = useState(null);
  const [showMedSuggestions, setShowMedSuggestions] = useState(false);
  const [showAllerSuggestions, setShowAllerSuggestions] = useState(false);

  // Recalculate BMI whenever height or weight changes
  useEffect(() => {
    const w = parseFloat(form.weight);
    const h = parseFloat(form.height);
    if (w > 0 && h > 50) {
      const bmi = w / Math.pow(h / 100, 2);
      setBmiDisplay(bmi.toFixed(1));
    } else {
      setBmiDisplay(null);
    }
  }, [form.weight, form.height]);

  function set(field, val) {
    setForm(prev => ({ ...prev, [field]: val }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  }

  function setAdherence(key, val) {
    setForm(prev => ({ ...prev, adherence: { ...prev.adherence, [key]: val } }));
  }

  function toggleSymptom(sym) {
    setForm(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(sym)
        ? prev.symptoms.filter(s => s !== sym)
        : [...prev.symptoms, sym],
    }));
  }

  function toggleDangerSign(key) {
    setForm(prev => ({
      ...prev,
      dangerSigns: prev.dangerSigns.includes(key)
        ? prev.dangerSigns.filter(k => k !== key)
        : [...prev.dangerSigns, key],
    }));
  }

  function appendSuggestion(field, word) {
    const raw = (form[field] || '').trimEnd();
    const lastComma = Math.max(raw.lastIndexOf(','), raw.lastIndexOf(';'));
    const base = lastComma >= 0 ? raw.slice(0, lastComma + 1) + ' ' : '';
    set(field, base + word + ', ');
    if (field === 'currentMedications') setShowMedSuggestions(false);
    if (field === 'allergies') setShowAllerSuggestions(false);
  }

  function getAgeYears() {
    const val = parseFloat(form.ageInput);
    if (isNaN(val)) return null;
    return ageUnit === 'months' ? val / 12 : val;
  }

  function validate() {
    const e = {};
    const ageYears = getAgeYears();

    if (!form.ageInput) {
      e.ageInput = 'Age is required';
    } else if (ageUnit === 'years' && (ageYears < 0 || ageYears > 17)) {
      e.ageInput = 'Age must be 0–17 years';
    } else if (ageUnit === 'months' && (parseFloat(form.ageInput) < 0 || parseFloat(form.ageInput) > 23)) {
      e.ageInput = 'For infants, enter age in months (0–23)';
    }

    if (!form.weight) e.weight = 'Weight is required';
    else if (parseFloat(form.weight) <= 0 || parseFloat(form.weight) > 150) e.weight = 'Weight must be between 1 and 150 kg';

    if (!form.height) e.height = 'Height is required (needed for BMI calculation)';
    else if (parseFloat(form.height) < 40 || parseFloat(form.height) > 220) e.height = 'Enter height in cm (40–220 cm)';

    if (!form.sex) e.sex = 'Sex is required';
    if (!form.severity) e.severity = 'Please select an asthma severity level';

    if (form.symptoms.length === 0 && form.dangerSigns.length === 0) {
      e.symptoms = 'Please select at least one symptom or danger sign';
    }

    return e;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const ageYears = getAgeYears();
    const ageMonths = ageUnit === 'months' ? parseFloat(form.ageInput) : Math.round(ageYears * 12);

    const auditId = generateAuditId({ ageYears, severity: form.severity });

    onSubmit({
      patientId: form.patientId.trim() || 'ANON',
      ageYears,
      ageMonths,
      ageUnit,
      ageInput: parseFloat(form.ageInput),
      height: parseFloat(form.height),
      weight: parseFloat(form.weight),
      sex: form.sex,
      severity: form.severity,
      symptoms: form.symptoms,
      currentMedications: form.currentMedications,
      allergies: form.allergies,
      notes: form.notes,
      dangerSigns: form.dangerSigns,
      adherence: form.adherence,
      auditId,
    });
  }

  const sevColors = {
    green:  { border: '#1D9E75', bg: '#E1F5EE', text: '#085041' },
    blue:   { border: '#378ADD', bg: '#E6F1FB', text: '#042C53' },
    amber:  { border: '#BA7517', bg: '#FAEEDA', text: '#412402' },
    orange: { border: '#D4700A', bg: '#FDE8D0', text: '#5C2E00' },
    red:    { border: '#A32D2D', bg: '#FCEBEB', text: '#501313' },
  };

  const hasDangerSigns = form.dangerSigns.length > 0;

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate>

      {/* ─ Emergency notice ─ */}
      {hasDangerSigns && (
        <div className={styles.emergencyBanner}>
          🚨 <strong>EMERGENCY PATHWAY ACTIVE</strong> — Danger signs detected. Call emergency services immediately. This tool is not a substitute for emergency care.
        </div>
      )}

      {/* ─ STEP 1: Patient Intake ─ */}
      <div className={styles.stepHeader}>
        <span className={styles.stepBadge}>Step 1</span> Tell us about the child
      </div>

      {/* Demographics */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>
          <span className={styles.sectionIcon}>👤</span>
          Basic information about the child
        </div>

        {/* Patient ID — optional for anonymity */}
        <div className={`${styles.field} ${styles.full}`}>
          <label>Nickname or ID <span className={styles.optional}>(optional — for your privacy)</span></label>
          <input
            type="text"
            placeholder="e.g. Child A or initials — your name stays private"
            value={form.patientId}
            onChange={e => set('patientId', e.target.value)}
          />
          <span className={styles.hint}>🔒 Your privacy matters. You do not need to share a full name.</span>
        </div>

        {/* Age with unit toggle */}
        <div className={styles.fieldGrid}>
          <div className={styles.field}>
            <label>
              Age *&nbsp;
              <span className={styles.ageToggle}>
                <button type="button"
                  className={`${styles.ageUnitBtn} ${ageUnit === 'years' ? styles.ageUnitActive : ''}`}
                  onClick={() => { setAgeUnit('years'); set('ageInput', ''); }}>Years</button>
                <button type="button"
                  className={`${styles.ageUnitBtn} ${ageUnit === 'months' ? styles.ageUnitActive : ''}`}
                  onClick={() => { setAgeUnit('months'); set('ageInput', ''); }}>Months (infants &lt;2 yr)</button>
              </span>
            </label>
            <input
              type="number"
              min={ageUnit === 'years' ? '0' : '0'}
              max={ageUnit === 'years' ? '17' : '23'}
              step={ageUnit === 'years' ? '0.1' : '1'}
              placeholder={ageUnit === 'years' ? '0–17 years' : '0–23 months'}
              value={form.ageInput}
              onChange={e => set('ageInput', e.target.value)}
              className={errors.ageInput ? styles.inputError : ''}
            />
            {errors.ageInput && <span className={styles.error}>{errors.ageInput}</span>}
            <span className={styles.hint}>Children 0–17 years. Use months for infants under 2.</span>
          </div>

          <div className={styles.field}>
            <label>Height (cm) * <span className={styles.optional}>used to check healthy weight</span></label>
            <input
              type="number" min="40" max="220" step="0.5"
              placeholder="e.g. 110"
              value={form.height}
              onChange={e => set('height', e.target.value)}
              className={errors.height ? styles.inputError : ''}
            />
            {errors.height && <span className={styles.error}>{errors.height}</span>}
          </div>

          <div className={styles.field}>
            <label>Weight (kg) *</label>
            <input
              type="number" min="1" max="150" step="0.1"
              placeholder="e.g. 24"
              value={form.weight}
              onChange={e => set('weight', e.target.value)}
              className={errors.weight ? styles.inputError : ''}
            />
            {errors.weight && <span className={styles.error}>{errors.weight}</span>}
          </div>

          <div className={styles.field}>
            <label>Sex *</label>
            <select value={form.sex} onChange={e => set('sex', e.target.value)}
              className={errors.sex ? styles.inputError : ''}>
              <option value="">Select…</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
            {errors.sex && <span className={styles.error}>{errors.sex}</span>}
          </div>
        </div>

        {/* BMI display */}
        {bmiDisplay && (
          <div className={styles.bmiDisplay}>
            📐 <strong>BMI: {bmiDisplay} kg/m²</strong>
            {parseFloat(bmiDisplay) >= 30 && <span className={styles.bmiAlert}> — Obese: consider obesity impact on asthma (GINA 2024 §3.4)</span>}
            {parseFloat(bmiDisplay) >= 25 && parseFloat(bmiDisplay) < 30 && <span className={styles.bmiWarn}> — Overweight: monitor asthma control carefully</span>}
          </div>
        )}
      </div>

      {/* STEP 2: Danger Signs */}
      <div className={styles.stepHeader}>
        <span className={styles.stepBadge} style={{ background: 'linear-gradient(135deg,#BE123C,#E11D48)' }}>Step 2</span> Is it an Emergency?
      </div>
      <div className={`${styles.section} ${hasDangerSigns ? styles.sectionDanger : ''}`}>
        <div className={styles.sectionTitle}>
          <span className={styles.sectionIcon}>🚨</span>
          Tick any warning signs you can see right now
        </div>
        <p style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: 12, fontWeight: 600 }}>
          These are signs that the child needs emergency help immediately — not this app.
        </p>
        <div className={styles.chipGrid}>
          {DANGER_SIGNS.map(ds => (
            <button key={ds.key} type="button"
              onClick={() => toggleDangerSign(ds.key)}
              className={`${styles.chip} ${styles.chipDanger} ${form.dangerSigns.includes(ds.key) ? styles.chipDangerOn : ''}`}>
              {ds.label}
            </button>
          ))}
        </div>
        <div className={styles.hotlineBox}>
          <div className={styles.hotlineTitle}>📞 Emergency Helplines — Call Immediately if Needed</div>
          <div className={styles.hotlineGrid}>
            {[
              { name: "Nigeria Emergency", num: "199" },
              { name: "Lagos LASAMBUS", num: "767" },
              { name: "Pan-Africa / GSM", num: "112" },
              { name: "NCDC Helpline", num: "0800-970000-10" },
            ].map(h => (
              <a key={h.name} href={`tel:${h.num}`} className={styles.hotlineChip} style={{ textDecoration: 'none' }}>
                <span>📞 {h.name}:</span><strong>{h.num}</strong>
              </a>
            ))}
          </div>
        </div>
        {hasDangerSigns && (
          <div className={styles.emergencyNote} style={{ marginTop: 12 }}>
            🚨 You ticked a warning sign — please STOP using this app and call emergency services immediately. Do not wait.
          </div>
        )}
      </div>

      {/* ─ STEP 3: Severity ─ */}
      <div className={styles.stepHeader}>
        <span className={styles.stepBadge}>Step 3</span> How bad is the asthma?
      </div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>
          <span className={styles.sectionIcon}>📊</span>
          How often does the child get asthma symptoms? *
        </div>
        {errors.severity && <span className={styles.error} style={{ marginBottom: 8, display: 'block' }}>{errors.severity}</span>}
        <div className={styles.severityGrid}>
          {SEVERITY_OPTIONS.map(opt => {
            const c = sevColors[opt.color];
            const isActive = form.severity === opt.key;
            return (
              <button key={opt.key} type="button"
                onClick={() => set('severity', opt.key)}
                className={styles.sevBtn}
                style={isActive ? { border: `2px solid ${c.border}`, background: c.bg } : {}}>
                <div className={styles.sevStep} style={isActive ? { background: c.border, color: '#fff' } : {}}>
                  Step {opt.step}
                </div>
                <div className={styles.sevLabel} style={isActive ? { color: c.text } : {}}>{opt.label}</div>
                <div className={styles.sevDesc}>{opt.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─ Symptoms ─ */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>
          <span className={styles.sectionIcon}>🫁</span>
          What symptoms does the child have? (select all that apply) *
        </div>
        {errors.symptoms && <span className={styles.error}>{errors.symptoms}</span>}
        <div className={styles.chipGrid}>
          {SYMPTOMS_LIST.map(sym => (
            <button key={sym} type="button"
              onClick={() => toggleSymptom(sym)}
              className={`${styles.chip} ${form.symptoms.includes(sym) ? styles.chipOn : ''}`}>
              {sym}
            </button>
          ))}
        </div>
        {form.symptoms.includes('Acute exacerbation') && (
          <div className={styles.exacerbationNote}>
            ⚠ You selected "Asthma attack" — a short course of steroid medicine (Prednisolone) may be recommended. If the child looks very unwell, use the emergency hotlines above first.
          </div>
        )}
      </div>

      {/* ─ Medications & Allergies ─ */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>
          <span className={styles.sectionIcon}>💊</span>
          Medicines &amp; allergies
        </div>
        <div className={styles.fieldGrid}>
          <div className={`${styles.field} ${styles.full}`} style={{ position: 'relative' }}>
            <label>Medicines the child already takes</label>
            <textarea
              rows={3}
              placeholder="e.g. salbutamol, propranolol, prednisolone, theophylline…"
              value={form.currentMedications}
              onChange={e => { set('currentMedications', e.target.value); setShowMedSuggestions(true); }}
              onBlur={() => setTimeout(() => setShowMedSuggestions(false), 300)}
            />
            {showMedSuggestions && (
              <MedSuggestions
                input={form.currentMedications}
                knownList={KNOWN_MEDICATIONS}
                onSelect={w => appendSuggestion('currentMedications', w)}
              />
            )}
            <span className={styles.hint}>List any medicines the child already takes, separated by commas. Type to see suggestions.</span>
          </div>

          <div className={`${styles.field} ${styles.full}`} style={{ position: 'relative' }}>
            <label>Allergic reactions to any medicine?</label>
            <textarea
              rows={2}
              placeholder="e.g. penicillin, aspirin, sulfonamides, NKDA…"
              value={form.allergies}
              onChange={e => { set('allergies', e.target.value); setShowAllerSuggestions(true); }}
              onBlur={() => setTimeout(() => setShowAllerSuggestions(false), 300)}
            />
            {showAllerSuggestions && (
              <MedSuggestions
                input={form.allergies}
                knownList={KNOWN_ALLERGENS}
                onSelect={w => appendSuggestion('allergies', w)}
              />
            )}
            <span className={styles.hint}>List any medicines or substances that cause an allergic reaction. Write "none" if there are none.</span>
          </div>

          <div className={`${styles.field} ${styles.full}`}>
            <label>Anything else we should know? (optional)</label>
            <textarea
              rows={2}
              placeholder="e.g. does the child have eczema? allergic to dust? asthma runs in the family?"
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* ─ STEP 5: Adherence ─ */}
      <div className={styles.stepHeader}>
        <span className={styles.stepBadge}>Step 5</span> How is the child managing?
      </div>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>
          <span className={styles.sectionIcon}>✅</span>
          Help us understand how the child is using their medicines
        </div>
        {ADHERENCE_QUESTIONS.map(q => (
          <div key={q.key} className={styles.adherenceRow}>
            <span className={styles.adherenceLabel}>{q.label}</span>
            <div className={styles.adherenceBtns}>
              {q.options.map(opt => (
                <button key={opt} type="button"
                  className={`${styles.adherenceBtn} ${form.adherence[q.key] === opt ? styles.adherenceBtnOn : ''}`}
                  onClick={() => setAdherence(q.key, opt)}>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button type="submit" className={styles.submitBtn}>
        <span>▶</span> Show me the medicines 💊
      </button>

      <p className={styles.disclaimer}>
        ⚕ This app gives guidance only. Always confirm medicines with your doctor or pharmacist before giving them to a child.
      </p>
    </form>
  );
}
