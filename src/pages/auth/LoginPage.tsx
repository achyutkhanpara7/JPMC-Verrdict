import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Select } from '../../components/Select';
import {
  IconClock, IconAssets, IconChangeAssurance, IconAuditLedger,
  IconRefresh, IconCircleCheck,
} from '../../components/icons';

interface LoginPageProps {
  /** Called after a successful sign-in / account creation. `remember` persists the session. */
  onSignIn: (remember: boolean) => void;
}

interface Feature {
  icon: ReactNode;
  title: string;
  desc: string;
}

const FEATURES: Feature[] = [
  { icon: <IconClock size={20} />, title: 'Lifecycle Intelligence', desc: '18-month advance alerts before any device reaches end of support.' },
  { icon: <IconAssets size={20} />, title: 'Asset Governance', desc: 'Every asset tracked, reconciled, and evaluated against vendor intelligence.' },
  { icon: <IconChangeAssurance size={20} />, title: 'Change Assurance', desc: 'Every ServiceNow change verified for risk, plan, and test evidence.' },
  { icon: <IconAuditLedger size={20} />, title: 'Audit-ready Evidence', desc: 'A hash-chained, tamper-evident ledger records every governance action.' },
];

const ROLES = ['Platform Admin', 'Infrastructure Lead', 'Global Change Manager', 'Compliance Auditor'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage({ onSignIn }: LoginPageProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  return (
    <div className="vd-login">
      {/* ---------- Left: branding ---------- */}
      <section className="vd-login-brand">
        <NetworkArt />

        {/* Brand lockup */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--vd-shadow-logo)' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 25, color: 'var(--vd-brand-mark)' }}>V</span>
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, letterSpacing: 2, fontSize: 21, lineHeight: 1 }}>VERRDICT</div>
            <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.72)', marginTop: 4, letterSpacing: 0.3 }}>Network Governance Platform</div>
          </div>
        </div>

        {/* Marketing + capabilities */}
        <div style={{ maxWidth: 520 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'clamp(34px, 3.4vw, 46px)', lineHeight: 1.06, letterSpacing: -0.5, margin: 0 }}>
            Governance<br />you can prove.
          </h1>
          <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'rgba(255,255,255,0.82)', margin: '18px 0 26px', maxWidth: 460 }}>
            Track every asset, catch lifecycle risk 18 months early, verify every change, and hand auditors evidence they can trust — from one command center.
          </p>
          <div style={{ display: 'grid', gap: 10 }}>
            {FEATURES.map((f) => (
              <div key={f.title} className="vd-login-feature">
                <span className="vd-login-feature-icon">{f.icon}</span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14.5, color: '#fff' }}>{f.title}</div>
                  <div style={{ fontSize: 12.5, lineHeight: 1.5, color: 'rgba(255,255,255,0.72)', marginTop: 2 }}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer — Verrdict only */}
        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)', letterSpacing: 0.2 }}>
          © 2026 Verrdict · Network Governance Platform
        </div>
      </section>

      {/* ---------- Right: auth form ---------- */}
      <main className="vd-login-main">
        <div key={mode} className="vd-login-card">
          {mode === 'signin'
            ? <SignInForm onSignIn={onSignIn} onSwitch={() => setMode('signup')} />
            : <SignUpForm onSignIn={onSignIn} onSwitch={() => setMode('signin')} />}
        </div>
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sign in                                                             */
/* ------------------------------------------------------------------ */
function SignInForm({ onSignIn, onSwitch }: { onSignIn: (remember: boolean) => void; onSwitch: () => void }) {
  const [email, setEmail] = useState('achyut.k@worldlink-us.com');
  const [password, setPassword] = useState('governance');
  const [remember, setRemember] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const emailRef = useRef<HTMLInputElement>(null);
  const passRef = useRef<HTMLInputElement>(null);
  const busy = status !== 'idle';
  const canSubmit = email.trim() !== '' && password !== '' && !busy;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = 'Enter your email address.';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    if (next.email) { emailRef.current?.focus(); return; }
    if (next.password) { passRef.current?.focus(); return; }
    runAuth(setStatus, () => onSignIn(remember));
  }

  return (
    <>
      <h2 style={titleStyle}>Sign in</h2>
      <p style={subtitleStyle}>Access your governance command center</p>

      <form onSubmit={submit} noValidate>
        <Field label="Email address" htmlFor="login-email" error={errors.email}>
          <input
            id="login-email" ref={emailRef} type="email" inputMode="email" autoComplete="email"
            autoCapitalize="none" spellCheck={false}
            className={`vd-input${errors.email ? ' error' : ''}`}
            value={email}
            onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors((s) => ({ ...s, email: undefined })); }}
            placeholder="you@company.com"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'login-email-err' : undefined}
            disabled={busy}
          />
        </Field>

        <PasswordField
          id="login-password" label="Password" value={password} error={errors.password}
          inputRef={passRef} show={showPass} onToggle={() => setShowPass((v) => !v)} disabled={busy}
          autoComplete="current-password"
          onChange={(v) => { setPassword(v); if (errors.password) setErrors((s) => ({ ...s, password: undefined })); }}
        />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, margin: '2px 0 24px' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 9, fontSize: 13.5, color: 'var(--vd-text-secondary)', cursor: 'pointer' }}>
            <input type="checkbox" className="vd-login-checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} disabled={busy} />
            Remember me
          </label>
          <a href="#forgot" onClick={(e) => e.preventDefault()} style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--vd-link)' }}>Forgot password?</a>
        </div>

        <SubmitButton status={status} canSubmit={canSubmit} idleLabel="Sign in" busyLabel="Signing in…" doneLabel="Signed in" />
      </form>

      <SwitchFooter prompt="Don't have an account?" action="Create account" onSwitch={onSwitch} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Create account                                                      */
/* ------------------------------------------------------------------ */
function SignUpForm({ onSignIn, onSwitch }: { onSignIn: (remember: boolean) => void; onSwitch: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('achyut.k@worldlink-us.com');
  const [password, setPassword] = useState('governance');
  const [role, setRole] = useState(ROLES[0]);
  const [showPass, setShowPass] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passRef = useRef<HTMLInputElement>(null);
  const busy = status !== 'idle';
  const canSubmit = name.trim() !== '' && email.trim() !== '' && password !== '' && !busy;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const next: { name?: string; email?: string; password?: string } = {};
    if (!name.trim()) next.name = 'Enter your full name.';
    if (!email.trim()) next.email = 'Enter your email address.';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Create a password.';
    else if (password.length < 8) next.password = 'Use at least 8 characters.';
    setErrors(next);
    if (next.name) { nameRef.current?.focus(); return; }
    if (next.email) { emailRef.current?.focus(); return; }
    if (next.password) { passRef.current?.focus(); return; }
    runAuth(setStatus, () => onSignIn(true));
  }

  return (
    <>
      <h2 style={titleStyle}>Create your account</h2>
      <p style={subtitleStyle}>Set up access to the governance command center</p>

      <form onSubmit={submit} noValidate>
        <Field label="Full name" htmlFor="signup-name" error={errors.name}>
          <input
            id="signup-name" ref={nameRef} type="text" autoComplete="name"
            className={`vd-input${errors.name ? ' error' : ''}`}
            value={name}
            onChange={(e) => { setName(e.target.value); if (errors.name) setErrors((s) => ({ ...s, name: undefined })); }}
            placeholder="Your full name"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'signup-name-err' : undefined}
            disabled={busy}
          />
        </Field>

        <Field label="Email address" htmlFor="signup-email" error={errors.email}>
          <input
            id="signup-email" ref={emailRef} type="email" inputMode="email" autoComplete="email"
            autoCapitalize="none" spellCheck={false}
            className={`vd-input${errors.email ? ' error' : ''}`}
            value={email}
            onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors((s) => ({ ...s, email: undefined })); }}
            placeholder="you@company.com"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'signup-email-err' : undefined}
            disabled={busy}
          />
        </Field>

        <PasswordField
          id="signup-password" label="Password" value={password} error={errors.password}
          inputRef={passRef} show={showPass} onToggle={() => setShowPass((v) => !v)} disabled={busy}
          autoComplete="new-password" placeholder="At least 8 characters"
          onChange={(v) => { setPassword(v); if (errors.password) setErrors((s) => ({ ...s, password: undefined })); }}
        />

        {/* Role */}
        <div style={{ marginBottom: 24 }}>
          <span id="signup-role-label" style={labelStyle}>Role</span>
          <Select
            value={role}
            onChange={setRole}
            options={ROLES}
            ariaLabel="Role"
            disabled={busy}
            style={{ width: '100%', height: 46, borderRadius: 10, fontSize: 14 }}
          />
        </div>

        <SubmitButton status={status} canSubmit={canSubmit} idleLabel="Create account" busyLabel="Creating account…" doneLabel="Account created" />
      </form>

      <SwitchFooter prompt="Already have an account?" action="Sign in" onSwitch={onSwitch} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */
const titleStyle: React.CSSProperties = {
  fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 30, letterSpacing: -0.4,
  color: 'var(--vd-text-heading)', margin: 0,
};
const subtitleStyle: React.CSSProperties = {
  fontSize: 14.5, color: 'var(--vd-text-secondary)', margin: '8px 0 30px',
};
const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--vd-text-label)', marginBottom: 8,
};

/** Simulated auth round-trip — UI only; no real credentials are checked. */
function runAuth(setStatus: (s: 'idle' | 'loading' | 'success') => void, done: () => void) {
  setStatus('loading');
  window.setTimeout(() => {
    setStatus('success');
    window.setTimeout(done, 550);
  }, 900);
}

function Field({ label, htmlFor, error, children }: { label: string; htmlFor: string; error?: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <label htmlFor={htmlFor} style={labelStyle}>{label}</label>
      {children}
      {error && <FieldError id={`${htmlFor}-err`}>{error}</FieldError>}
    </div>
  );
}

function PasswordField({ id, label, value, error, inputRef, show, onToggle, onChange, disabled, autoComplete, placeholder = '••••••••' }: {
  id: string; label: string; value: string; error?: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
  show: boolean; onToggle: () => void; onChange: (v: string) => void;
  disabled?: boolean; autoComplete?: string; placeholder?: string;
}) {
  return (
    <div style={{ marginBottom: 18 }}>
      <label htmlFor={id} style={labelStyle}>{label}</label>
      <div className="vd-input-wrap">
        <input
          id={id} ref={inputRef} type={show ? 'text' : 'password'} autoComplete={autoComplete}
          className={`vd-input${error ? ' error' : ''}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          disabled={disabled}
        />
        <button type="button" className="vd-input-eye" onClick={onToggle} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>
          {show ? <EyeOff /> : <Eye />}
        </button>
      </div>
      {error && <FieldError id={`${id}-err`}>{error}</FieldError>}
    </div>
  );
}

function SubmitButton({ status, canSubmit, idleLabel, busyLabel, doneLabel }: {
  status: 'idle' | 'loading' | 'success'; canSubmit: boolean; idleLabel: string; busyLabel: string; doneLabel: string;
}) {
  return (
    <button
      type="submit"
      className="vd-btn vd-btn-primary"
      disabled={!canSubmit}
      aria-busy={status === 'loading'}
      style={{ width: '100%', height: 48, borderRadius: 12, fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9, boxShadow: 'var(--vd-shadow-primary-btn)' }}
    >
      {status === 'loading' && <IconRefresh size={17} style={{ animation: 'vdSpin .9s linear infinite' }} />}
      {status === 'success' && <IconCircleCheck size={18} />}
      {status === 'loading' ? busyLabel : status === 'success' ? doneLabel : idleLabel}
    </button>
  );
}

function SwitchFooter({ prompt, action, onSwitch }: { prompt: string; action: string; onSwitch: () => void }) {
  return (
    <div style={{ marginTop: 26, paddingTop: 22, borderTop: '1px solid var(--vd-border)', textAlign: 'center', fontSize: 13.5, color: 'var(--vd-text-secondary)' }}>
      {prompt}{' '}
      <button type="button" onClick={onSwitch} className="vd-btn" style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', fontWeight: 700, color: 'var(--vd-link)', cursor: 'pointer' }}>
        {action}
      </button>
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div id={id} role="alert" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 7, fontSize: 12.5, fontWeight: 500, color: 'var(--vd-red-text)' }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v5" />
        <path d="M12 16h.01" />
      </svg>
      {children}
    </div>
  );
}

function Eye() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function EyeOff() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path d="M9.9 4.24A9.1 9.1 0 0 1 12 4c6.5 0 10 7 10 7a13.2 13.2 0 0 1-2.16 2.92" />
      <path d="M6.5 6.5A13.3 13.3 0 0 0 2 12s3.5 7 10 7a9.1 9.1 0 0 0 4.1-.94" />
      <path d="M3 3l18 18" />
    </svg>
  );
}

/** Subtle abstract network graph — decorative, low-opacity, bottom-right. */
function NetworkArt() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 400"
      style={{ position: 'absolute', right: -40, bottom: -40, width: 420, height: 420, opacity: 0.5, pointerEvents: 'none' }}
    >
      <g fill="none" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="1.4">
        <path d="M70 300 L160 210 L250 250 L330 150" />
        <path d="M160 210 L150 110 L250 90" />
        <path d="M250 250 L340 300 L330 150" />
        <path d="M160 210 L250 90" />
        <path d="M250 90 L330 150" />
        <path d="M70 300 L150 110" />
      </g>
      <g fill="#ffffff">
        {[
          [70, 300, 4], [160, 210, 6], [250, 250, 5], [330, 150, 6],
          [150, 110, 5], [250, 90, 6], [340, 300, 4],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fillOpacity={i % 2 ? 0.5 : 0.28} />
        ))}
      </g>
      <g fill="none" stroke="#ffffff" strokeOpacity="0.28">
        <circle cx="250" cy="90" r="13" />
        <circle cx="160" cy="210" r="13" />
      </g>
    </svg>
  );
}
