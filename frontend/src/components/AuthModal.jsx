/**
 * ==============================================================================
 * Component: AuthModal.jsx  (Login / Register Modal)
 * Path: frontend/src/components/AuthModal.jsx
 *
 * Purpose:
 *   Premium glassmorphism modal that handles both:
 *     • LOGIN  — email + password via POST /api/auth/login
 *     • SIGNUP — name + email + password via POST /api/auth/register
 *
 *   On success the parent App gets the authenticated user back and can
 *   show the profile button in the Navbar.
 * ==============================================================================
 */

import React, { useState } from 'react';
import { X, Mail, Lock, User, Eye, EyeOff, Sparkles, LogIn, UserPlus } from 'lucide-react';
import { API_BASE } from '../utils/api';

const API = API_BASE;

export default function AuthModal({ onClose, onAuthSuccess }) {
  // Toggle between 'login' and 'register' tabs
  const [tab, setTab]         = useState('login');

  // Form fields
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [name, setName]           = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');

  // UI state
  const [showPwd, setShowPwd]         = useState(false);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg]   = useState('');

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const NAME_REGEX  = /^[A-Za-z\s.'-]+$/;
  const PWD_REGEX   = /^(?=.*[A-Za-z])(?=.*\d).{6,128}$/;

  const clearFieldError = (field) => {
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: '' } : prev));
    if (error) setError('');
  };

  // ---------------------------------------------------------------------------
  // Reset fields when switching tabs
  // ---------------------------------------------------------------------------
  const switchTab = (newTab) => {
    setTab(newTab);
    setError('');
    setFieldErrors({});
    setSuccessMsg('');
    setEmail(''); setPassword(''); setName(''); setConfirmPwd('');
  };

  // ---------------------------------------------------------------------------
  // Submit handler
  // ---------------------------------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const errs = {};
    const cleanEmail = email.trim();
    const cleanName  = name.trim();

    if (tab === 'register') {
      if (!cleanName || cleanName.length < 2 || cleanName.length > 60 || !NAME_REGEX.test(cleanName)) {
        errs.name = 'Full name must be 2–60 characters (letters only).';
      }
    }
    if (!cleanEmail) {
      errs.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(cleanEmail)) {
      errs.email = 'Please enter a valid email address (e.g. name@example.com).';
    }

    if (!password) {
      errs.password = 'Password is required.';
    } else if (tab === 'register') {
      if (!PWD_REGEX.test(password)) {
        errs.password = 'Use 6–128 characters with at least 1 letter and 1 number.';
      }
      if (!confirmPwd) {
        errs.confirmPwd = 'Please confirm your password.';
      } else if (password !== confirmPwd) {
        errs.confirmPwd = 'Passwords do not match.';
      }
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setError(Object.values(errs)[0]);
      return;
    }
    setFieldErrors({});

    setLoading(true);

    try {
      const endpoint = tab === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body     = tab === 'login'
        ? { email: email.trim(), password }
        : { email: email.trim(), password, displayName: name.trim() };

      const res  = await fetch(`${API}${endpoint}`, {
        method:      'POST',
        headers:     { 'Content-Type': 'application/json' },
        body:        JSON.stringify(body),
        credentials: 'include',   // ← Required to send / receive the session cookie
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please try again.');
      } else {
        setSuccessMsg(data.message || 'Success!');
        // Notify parent with logged-in user object
        setTimeout(() => {
          onAuthSuccess(data.user);
        }, 800);
      }
    } catch (err) {
      setError('Cannot connect to backend server. Please verify the API URL or try again.');
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <div className="auth-overlay" onClick={onClose}>
      <div
        className="auth-modal glass-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={tab === 'login' ? 'Login' : 'Create Account'}
      >
        {/* ── Close Button ── */}
        <button className="auth-close-btn" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        {/* ── Brand Header ── */}
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <Sparkles size={22} color="#fff" />
          </div>
          <h2 className="auth-brand-title">Yojana Setu</h2>
          <p className="auth-brand-sub">Access your personalized scheme dashboard</p>
        </div>

        {/* ── Tabs ── */}
        <div className="auth-tabs">
          <button
            className={`auth-tab-btn ${tab === 'login' ? 'auth-tab-active' : ''}`}
            onClick={() => switchTab('login')}
            type="button"
          >
            <LogIn size={15} style={{ marginRight: 6 }} />
            Sign In
          </button>
          <button
            className={`auth-tab-btn ${tab === 'register' ? 'auth-tab-active' : ''}`}
            onClick={() => switchTab('register')}
            type="button"
          >
            <UserPlus size={15} style={{ marginRight: 6 }} />
            Create Account
          </button>
        </div>

        {/* ── Form ── */}
        <form className="auth-form" onSubmit={handleSubmit} noValidate>

          {/* Name (Register only) */}
          {tab === 'register' && (
            <div className="auth-field">
              <label htmlFor="auth-name" className="auth-label">Full Name</label>
              <div className="auth-input-wrap">
                <User size={15} className="auth-input-icon" />
                <input
                  id="auth-name"
                  type="text"
                  className="auth-input"
                  placeholder="e.g. Ramesh Kumar"
                  value={name}
                  onChange={(e) => { setName(e.target.value); clearFieldError('name'); }}
                  autoComplete="name"
                  style={fieldErrors.name ? { borderColor: '#ef4444' } : undefined}
                />
              </div>
              {fieldErrors.name && (
                <p style={{ color: '#f87171', fontSize: '0.75rem', marginTop: 4 }}>{fieldErrors.name}</p>
              )}
            </div>
          )}

          {/* Email */}
          <div className="auth-field">
            <label htmlFor="auth-email" className="auth-label">Email Address</label>
            <div className="auth-input-wrap">
              <Mail size={15} className="auth-input-icon" />
              <input
                id="auth-email"
                type="email"
                className="auth-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); clearFieldError('email'); }}
                autoComplete="email"
                style={fieldErrors.email ? { borderColor: '#ef4444' } : undefined}
                required
              />
            </div>
            {fieldErrors.email && (
              <p style={{ color: '#f87171', fontSize: '0.75rem', marginTop: 4 }}>{fieldErrors.email}</p>
            )}
          </div>

          {/* Password */}
          <div className="auth-field">
            <label htmlFor="auth-password" className="auth-label">Password</label>
            <div className="auth-input-wrap">
              <Lock size={15} className="auth-input-icon" />
              <input
                id="auth-password"
                type={showPwd ? 'text' : 'password'}
                className="auth-input"
                placeholder={tab === 'register' ? 'Min. 6 chars (letter + number)' : 'Enter your password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); clearFieldError('password'); }}
                autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                style={fieldErrors.password ? { borderColor: '#ef4444' } : undefined}
                required
              />
              <button
                type="button"
                className="auth-eye-btn"
                onClick={() => setShowPwd(p => !p)}
                tabIndex={-1}
                aria-label={showPwd ? 'Hide password' : 'Show password'}
              >
                {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {fieldErrors.password && (
              <p style={{ color: '#f87171', fontSize: '0.75rem', marginTop: 4 }}>{fieldErrors.password}</p>
            )}
          </div>

          {/* Confirm Password (Register only) */}
          {tab === 'register' && (
            <div className="auth-field">
              <label htmlFor="auth-confirm" className="auth-label">Confirm Password</label>
              <div className="auth-input-wrap">
                <Lock size={15} className="auth-input-icon" />
                <input
                  id="auth-confirm"
                  type={showPwd ? 'text' : 'password'}
                  className="auth-input"
                  placeholder="Re-enter your password"
                  value={confirmPwd}
                  onChange={(e) => { setConfirmPwd(e.target.value); clearFieldError('confirmPwd'); }}
                  autoComplete="new-password"
                  style={fieldErrors.confirmPwd ? { borderColor: '#ef4444' } : undefined}
                />
              </div>
              {fieldErrors.confirmPwd && (
                <p style={{ color: '#f87171', fontSize: '0.75rem', marginTop: 4 }}>{fieldErrors.confirmPwd}</p>
              )}
            </div>
          )}

          {/* Error / Success Messages */}
          {error      && <div className="auth-msg auth-msg-error">{error}</div>}
          {successMsg && <div className="auth-msg auth-msg-success">✓ {successMsg}</div>}

          {/* Submit Button */}
          <button
            type="submit"
            className="auth-submit-btn btn-primary"
            disabled={loading}
            id={tab === 'login' ? 'btn-login-submit' : 'btn-register-submit'}
          >
            {loading
              ? (tab === 'login' ? 'Signing in…' : 'Creating account…')
              : (tab === 'login' ? 'Sign In'     : 'Create Account')}
          </button>

        </form>

        {/* ── Switch Mode Footer ── */}
        <p className="auth-footer-text">
          {tab === 'login'
            ? <>Don't have an account? <button className="auth-link-btn" onClick={() => switchTab('register')}>Sign up free</button></>
            : <>Already have an account? <button className="auth-link-btn" onClick={() => switchTab('login')}>Sign in</button></>
          }
        </p>
      </div>
    </div>
  );
}
