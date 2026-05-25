import React, { useState, useEffect, useRef } from 'react';
import { register, login } from '../utils/auth';
import styles from './LoginPage.module.css';

function BreathingCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let frame = 0;
    let raf;
    const resize = () => {
      canvas.width  = canvas.offsetWidth  * devicePixelRatio;
      canvas.height = canvas.offsetHeight * devicePixelRatio;
      ctx.scale(devicePixelRatio, devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const W = canvas.offsetWidth, H = canvas.offsetHeight;
      ctx.clearRect(0, 0, W, H);
      frame += 0.012;

      // Floating orbs
      const orbs = [
        { x: W*0.2, y: H*0.3, r: 180, phase: 0     },
        { x: W*0.8, y: H*0.6, r: 220, phase: 1.2   },
        { x: W*0.5, y: H*0.8, r: 150, phase: 2.4   },
        { x: W*0.15,y: H*0.75,r: 120, phase: 0.8   },
        { x: W*0.85,y: H*0.2, r: 130, phase: 1.9   },
      ];
      orbs.forEach(o => {
        const pulse = 1 + 0.12 * Math.sin(frame + o.phase);
        const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r * pulse);
        grad.addColorStop(0, 'rgba(20,184,166,0.18)');
        grad.addColorStop(0.5,'rgba(14,116,144,0.08)');
        grad.addColorStop(1, 'rgba(14,116,144,0)');
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r * pulse, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      });

      // Breathing rings from centre
      const cx = W * 0.5, cy = H * 0.42;
      for (let i = 0; i < 5; i++) {
        const t = (frame * 0.6 + i * 0.4) % (Math.PI * 2);
        const progress = (Math.sin(t) + 1) / 2;
        const radius   = 40 + progress * 160 + i * 30;
        const alpha    = (1 - progress) * 0.22;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(20,184,166,${alpha})`;
        ctx.lineWidth   = 1.5;
        ctx.stroke();
      }

      // Floating particles
      for (let i = 0; i < 22; i++) {
        const seed = i * 137.5;
        const x = ((seed * 0.618 + frame * 0.04 * (i % 3 === 0 ? 1 : -0.5)) % 1) * W;
        const y = ((seed * 0.381 + frame * 0.02) % 1) * H;
        const r = 2 + (i % 4);
        const a = 0.15 + 0.2 * Math.abs(Math.sin(frame + i));
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(20,184,166,${a})`;
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} className={styles.canvas} />;
}

function PasswordStrength({ password }) {
  if (!password) return null;
  let score = 0;
  if (password.length >= 8)           score++;
  if (/[A-Z]/.test(password))        score++;
  if (/[0-9]/.test(password))        score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const labels = ['Weak','Fair','Good','Strong'];
  const colors = ['#F43F5E','#FB923C','#FBBF24','#14B8A6'];
  return (
    <div className={styles.strength}>
      <div className={styles.strengthBars}>
        {[0,1,2,3].map(i => (
          <div key={i} className={styles.strengthBar}
            style={{ background: i < score ? colors[score-1] : 'rgba(255,255,255,0.15)', transition:'background 0.3s' }} />
        ))}
      </div>
      <span style={{ color: score > 0 ? colors[score-1] : '#9CA3AF', fontSize: 11, fontWeight: 700 }}>
        {score > 0 ? labels[score-1] : ''}
      </span>
    </div>
  );
}

export default function LoginPage({ onAuth }) {
  const [mode, setMode]         = useState('login'); // 'login' | 'register'
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [form, setForm]         = useState({ fullName: '', email: '', password: '', confirm: '' });
  const [mounted, setMounted]   = useState(false);

  useEffect(() => { setTimeout(() => setMounted(true), 60); }, []);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); setError(''); }
  function switchMode(m) { setMode(m); setError(''); setSuccess(''); setForm({ fullName:'',email:'',password:'',confirm:'' }); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setSuccess('');
    if (mode === 'register') {
      if (!form.fullName.trim()) return setError('Please enter your name.');
      if (!form.email.includes('@')) return setError('Enter a valid email address.');
      if (form.password.length < 6) return setError('Password must be at least 6 characters.');
      if (form.password !== form.confirm) return setError('Passwords do not match.');
    } else {
      if (!form.email.includes('@')) return setError('Enter a valid email address.');
      if (!form.password) return setError('Please enter your password.');
    }
    setLoading(true);
    const result = mode === 'register'
      ? await register(form)
      : await login(form);
    setLoading(false);
    if (!result.ok) return setError(result.error);
    setSuccess(mode === 'register' ? 'Account created! Welcome 🎉' : 'Welcome back! 👋');
    setTimeout(() => onAuth(result.session), 700);
  }

  return (
    <div className={`${styles.shell} ${mounted ? styles.shellVisible : ''}`}>
      <BreathingCanvas />

      <div className={`${styles.card} ${mounted ? styles.cardVisible : ''}`}>

        {/* Left panel */}
        <div className={styles.left}>
          <div className={styles.leftLogo}>
            <div className={styles.leftIcon}>🫁</div>
            <div className={styles.leftBrand}>BreatheWell Buddy</div>
            <div className={styles.leftTagline}>Your child's asthma care companion</div>
          </div>
          <div className={styles.leftFeatures}>
            {[
              { icon: '💊', text: 'Personalised medicine recommendations' },
              { icon: '🛡️', text: 'Drug safety & interaction checks' },
              { icon: '📖', text: 'GINA 2024 clinical guidelines' },
              { icon: '🔒', text: 'Your data stays on your device' },
            ].map((f, i) => (
              <div key={i} className={styles.leftFeature}
                style={{ animationDelay: `${0.3 + i * 0.1}s` }}>
                <span>{f.icon}</span><span>{f.text}</span>
              </div>
            ))}
          </div>
          <div className={styles.leftBadge}>GINA 2024 · BTS/SIGN 2024 · BNFc 2024</div>
        </div>

        {/* Right panel — form */}
        <div className={styles.right}>
          {/* Tab switcher */}
          <div className={styles.tabs}>
            <button className={`${styles.tab} ${mode==='login' ? styles.tabActive : ''}`}
              onClick={() => switchMode('login')} type="button">Sign in</button>
            <button className={`${styles.tab} ${mode==='register' ? styles.tabActive : ''}`}
              onClick={() => switchMode('register')} type="button">Create account</button>
          </div>

          <div className={styles.formWrap}>
            <h2 className={styles.formTitle}>
              {mode === 'login' ? 'Welcome back 👋' : 'Get started for free ✨'}
            </h2>
            <p className={styles.formSub}>
              {mode === 'login'
                ? 'Sign in to access your asthma care records.'
                : 'Create a private account to save and access recommendations.'}
            </p>

            <form onSubmit={handleSubmit} noValidate>
              {mode === 'register' && (
                <div className={`${styles.field} ${styles.fieldAnimate}`} style={{ animationDelay: '0s' }}>
                  <label>Full name</label>
                  <div className={styles.inputWrap}>
                    <span className={styles.inputIcon}>👤</span>
                    <input type="text" placeholder="e.g. Amara Johnson"
                      value={form.fullName} onChange={e => set('fullName', e.target.value)} />
                  </div>
                </div>
              )}

              <div className={`${styles.field} ${styles.fieldAnimate}`}
                style={{ animationDelay: mode==='register' ? '0.05s' : '0s' }}>
                <label>Email address</label>
                <div className={styles.inputWrap}>
                  <span className={styles.inputIcon}>✉️</span>
                  <input type="email" placeholder="you@example.com"
                    value={form.email} onChange={e => set('email', e.target.value)} />
                </div>
              </div>

              <div className={`${styles.field} ${styles.fieldAnimate}`}
                style={{ animationDelay: mode==='register' ? '0.1s' : '0.05s' }}>
                <label>Password</label>
                <div className={styles.inputWrap}>
                  <span className={styles.inputIcon}>🔑</span>
                  <input type={showPw ? 'text' : 'password'}
                    placeholder={mode==='register' ? 'Min. 6 characters' : 'Your password'}
                    value={form.password} onChange={e => set('password', e.target.value)} />
                  <button type="button" className={styles.eyeBtn}
                    onClick={() => setShowPw(p => !p)} tabIndex={-1}>
                    {showPw ? '🙈' : '👁️'}
                  </button>
                </div>
                {mode === 'register' && <PasswordStrength password={form.password} />}
              </div>

              {mode === 'register' && (
                <div className={`${styles.field} ${styles.fieldAnimate}`} style={{ animationDelay: '0.15s' }}>
                  <label>Confirm password</label>
                  <div className={styles.inputWrap}>
                    <span className={styles.inputIcon}>🔒</span>
                    <input type={showPw ? 'text' : 'password'} placeholder="Repeat password"
                      value={form.confirm} onChange={e => set('confirm', e.target.value)} />
                  </div>
                </div>
              )}

              {error && (
                <div className={styles.errorBox}>
                  <span>⚠</span> {error}
                </div>
              )}
              {success && (
                <div className={styles.successBox}>
                  <span>✅</span> {success}
                </div>
              )}

              <button type="submit" className={styles.submitBtn} disabled={loading}>
                {loading
                  ? <span className={styles.spinner} />
                  : mode === 'login' ? 'Sign in →' : 'Create account →'}
              </button>
            </form>

            <p className={styles.privacyNote}>
              🔒 Your data is stored only on this device — never sent to any server.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
