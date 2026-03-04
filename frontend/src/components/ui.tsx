import React from 'react';
import { useLocation } from 'react-router-dom';

const STEPS = [
  { path: '/', label: 'Search' },
  { path: '/flights', label: 'Flights' },
  { path: '/passengers', label: 'Passengers' },
  { path: '/services', label: 'Services' },
  { path: '/review', label: 'Review' },
  { path: '/payment', label: 'Payment' },
  { path: '/confirmation', label: 'Confirmed' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const currentIdx = STEPS.findIndex((s) => s.path === location.pathname);

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      {/* Header */}
      <header style={{ background: '#1e40af', color: 'white', padding: '0 24px', display: 'flex', alignItems: 'center', height: 60 }}>
        <a href="/" style={{ color: 'white', textDecoration: 'none', fontWeight: 700, fontSize: 20 }}>
          ✈️ Qoomlee Airlines
        </a>
        <span style={{ marginLeft: 8, fontSize: 13, opacity: 0.7 }}>Shine and fly, reach the sky.</span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 16 }}>
          <a href="/booking" style={{ color: 'white', textDecoration: 'none', fontSize: 14, opacity: 0.9 }}>
            Manage Booking
          </a>
        </div>
      </header>

      {/* Progress bar (only on booking flow pages) */}
      {currentIdx >= 0 && currentIdx < STEPS.length - 1 && (
        <div style={{ background: '#1e3a8a', padding: '12px 24px' }}>
          <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', gap: 4 }}>
            {STEPS.slice(0, -1).map((step, idx) => (
              <div key={step.path} style={{ flex: 1, textAlign: 'center' }}>
                <div style={{
                  height: 4,
                  background: idx <= currentIdx ? '#60a5fa' : 'rgba(255,255,255,0.2)',
                  borderRadius: 2,
                  marginBottom: 4,
                }} />
                <span style={{ fontSize: 11, color: idx <= currentIdx ? '#bfdbfe' : 'rgba(255,255,255,0.4)' }}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      <main style={{ maxWidth: 900, margin: '32px auto', padding: '0 24px' }}>
        {children}
      </main>
    </div>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ background: 'white', borderRadius: 12, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.08)', ...style }}>
      {children}
    </div>
  );
}

export function Button({
  children,
  onClick,
  disabled,
  variant = 'primary',
  type = 'button',
  style,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'outline';
  type?: 'button' | 'submit';
  style?: React.CSSProperties;
}) {
  const base: React.CSSProperties = {
    padding: '10px 20px',
    borderRadius: 8,
    border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontWeight: 600,
    fontSize: 15,
    transition: 'opacity 0.15s',
    opacity: disabled ? 0.5 : 1,
    ...style,
  };

  const variants: Record<string, React.CSSProperties> = {
    primary: { background: '#1e40af', color: 'white' },
    secondary: { background: '#f1f5f9', color: '#1e293b' },
    outline: { background: 'transparent', color: '#1e40af', border: '2px solid #1e40af' },
  };

  return (
    <button type={type} onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant] }}>
      {children}
    </button>
  );
}

export function Input({
  label,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 14, color: '#374151' }}>
        {label}
      </label>
      <input
        {...props}
        style={{
          width: '100%',
          padding: '8px 12px',
          borderRadius: 8,
          border: error ? '2px solid #ef4444' : '1.5px solid #d1d5db',
          fontSize: 15,
          boxSizing: 'border-box',
          outline: 'none',
        }}
      />
      {error && <p style={{ color: '#ef4444', fontSize: 13, margin: '4px 0 0' }}>{error}</p>}
    </div>
  );
}

export function Select({
  label,
  error,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 14, color: '#374151' }}>
        {label}
      </label>
      <select
        {...props}
        style={{
          width: '100%',
          padding: '8px 12px',
          borderRadius: 8,
          border: error ? '2px solid #ef4444' : '1.5px solid #d1d5db',
          fontSize: 15,
          background: 'white',
          boxSizing: 'border-box',
        }}
      >
        {children}
      </select>
      {error && <p style={{ color: '#ef4444', fontSize: 13, margin: '4px 0 0' }}>{error}</p>}
    </div>
  );
}

export function Alert({ message, type = 'error' }: { message: string; type?: 'error' | 'success' | 'info' }) {
  const colors = {
    error: { bg: '#fef2f2', border: '#fca5a5', text: '#991b1b' },
    success: { bg: '#f0fdf4', border: '#86efac', text: '#166534' },
    info: { bg: '#eff6ff', border: '#93c5fd', text: '#1e40af' },
  };
  const c = colors[type];
  return (
    <div style={{ background: c.bg, border: `1px solid ${c.border}`, borderRadius: 8, padding: '12px 16px', color: c.text, marginBottom: 16 }}>
      {message}
    </div>
  );
}

export function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

export function formatPrice(price: number, currency = 'THB') {
  return `${currency} ${price.toLocaleString()}`;
}
