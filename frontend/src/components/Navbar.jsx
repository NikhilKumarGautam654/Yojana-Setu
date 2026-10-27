/**
 * ==============================================================================
 * Component: Navbar (मुख्य नेविगेशन बार)
 * Path: frontend/src/components/Navbar.jsx
 * ==============================================================================
 */

import React from 'react';
import { Sparkles, Globe, Sun, Moon, User, LogOut, LogIn } from 'lucide-react';

export default function Navbar({
  currentLang,
  setCurrentLang,
  theme,
  setTheme,
  onOpenProfile,
  authUser,     // { email, displayName, userId } | null
  onLogout,
}) {
  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिन्दी (Hindi)' },
    { code: 'mr', name: 'मराठी (Marathi)' },
    { code: 'ta', name: 'தமிழ் (Tamil)' },
    { code: 'te', name: 'తెలుగు (Telugu)' },
    { code: 'bn', name: 'বাংলা (Bengali)' },
  ];

  const toggleTheme = () => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <header className="ys-navbar glass-card">
      <div className="container navbar-inner">

        {/* ── Left: Brand Logo + Portal Title ── */}
        <div className="navbar-brand">
          <div className="navbar-logo-icon">
            <Sparkles size={22} color="#FFF" />
          </div>
          <div>
            <div className="navbar-brand-header">
              <h1 className="ys-brand-title">Yojana Setu</h1>
              <span className="glass-pill navbar-brand-badge">SC Welfare</span>
            </div>
            <p className="navbar-brand-tagline">
              AI Scheme Recommender &amp; Concessional Credit Platform
            </p>
          </div>
        </div>

        {/* ── Right: Language Selector + Auth Controls + Theme Toggle ── */}
        <div className="navbar-right">

          {/* Indic Language Dropdown */}
          <div className="navbar-lang-box">
            <Globe size={14} color="var(--accent-cyan)" />
            <select
              value={currentLang}
              onChange={(e) => setCurrentLang(e.target.value)}
              className="navbar-lang-select"
              title="Select portal language"
              aria-label="Select language"
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code} className="navbar-lang-option">
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          {/* ── Auth Controls ── */}
          {authUser ? (
            /* LOGGED-IN: Display name chip + Profile button + Logout */
            <div className="navbar-auth-user">
              {/* User avatar + name chip */}
              <button
                className="navbar-user-chip"
                onClick={onOpenProfile}
                title={`Logged in as ${authUser.email}`}
                aria-label="Open your profile"
                id="btn-open-profile"
              >
                <div className="navbar-user-avatar">
                  {authUser.displayName?.[0]?.toUpperCase() || <User size={14} />}
                </div>
                <span className="navbar-user-name">{authUser.displayName}</span>
              </button>

              {/* Logout button */}
              <button
                className="navbar-logout-btn"
                onClick={onLogout}
                title="Sign out of Yojana Setu"
                aria-label="Logout"
                id="btn-navbar-logout"
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            /* GUEST: Single "Sign In" button */
            <button
              className="navbar-signin-btn"
              onClick={onOpenProfile}
              title="Sign in to access your profile and saved history"
              aria-label="Sign in"
              id="btn-navbar-signin"
            >
              <LogIn size={15} />
              <span>Sign In</span>
            </button>
          )}

          {/* Dark / Light Theme Toggle Button */}
          <button
            className="navbar-theme-btn"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

      </div>
    </header>
  );
}

