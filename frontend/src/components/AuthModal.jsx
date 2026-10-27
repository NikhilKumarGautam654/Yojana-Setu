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

const API = 'http://localhost:8000';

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
  const [successMsg, setSuccessMsg]   = useState('');

  // ---------------------------------------------------------------------------
  // Reset fields when switching tabs
  // ---------------------------------------------------------------------------
  const switchTab = (newTab) => {
    setTab(newTab);
    setError('');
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

    // Client-side validation
    if (!email.trim() || !password) {
      return setError('Email and password are required.');
    }
    if (tab === 'register') {
      if (password.length < 6) {
        return setError('Password must be at least 6 characters.');
      }
      if (password !== confirmPwd) {
        return setError('Passwords do not match.');
      }
    }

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
      setError('Cannot connect to server. Make sure the backend is running on port 8000.');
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
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
              </div>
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
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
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
                placeholder={tab === 'register' ? 'Min. 6 characters' : 'Enter your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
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
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  autoComplete="new-password"
                />
              </div>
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
