/**
 * ==============================================================================
 * Component: App (मुख्य अनुप्रयोग घटक)
 * Path: frontend/src/App.jsx
 *
 * Purpose:
 * Root component that orchestrates the entire Yojana Setu single-page application.
 *
 * Restructured Architecture (Oct 2026):
 * ─────────────────────────────────────
 * The app is now a single scrollable page with clear sections instead of tabs:
 *
 *  1. Navbar        — Logo | Profile Button | Language Switcher | Theme Toggle
 *  2. LandingHeader — Rich hero section: mission, who-we-help, how-it-works, about
 *  3. SchemeFinder  — The 4-step intake wizard + results view (inline, no tab)
 *  4. Analytics     — Platform impact metrics (inline section, not a tab)
 *  5. SiteFooter    — 4-column footer with links, schemes, contact, disclaimer
 *
 * Removed from Navigation:
 * ─────────────────────────
 *  ✕ Gemini AI Assistant tab    (Gemini still used internally in results view)
 *  ✕ Scheme Directory tab       (Redundant; schemes shown after matching)
 *  ✕ Admin Portal tab           (Managed by developers on the backend)
 *  ✕ Doc Checklist tab          (Now embedded inline in SchemeResultsView)
 *  ✕ Analytics tab              (Now shown as inline section on main page)
 *
 * New Features:
 * ─────────────
 *  ✓ Dark / Light theme toggle stored in localStorage
 *  ✓ User profile shown as a slide-in modal from the navbar profile button
 *  ✓ DocumentChecklist shown inline inside SchemeResultsView after scheme selection
 * ==============================================================================
 */

import React, { useState, useEffect, useRef } from 'react';

// Core Layout Components
import Navbar      from './components/Navbar';
import LandingHeader from './components/LandingHeader';
import SiteFooter  from './components/SiteFooter';

// Feature Components
import SchemeMatcher       from './components/SchemeMatcher';
import UserProfileManager  from './components/UserProfileManager';
import AnalyticsDashboard  from './components/AnalyticsDashboard';
import AuthModal           from './components/AuthModal';

// Icons
import { X, BarChart3, Sparkles } from 'lucide-react';
import { API_BASE } from './utils/api';

const API = API_BASE;

export default function App() {
  // ---------------------------------------------------------------------------
  // Theme State — persisted to localStorage so preference survives page refresh
  // 'dark' (default) | 'light'
  // ---------------------------------------------------------------------------
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('ys_theme') || 'light';
  });

  // Persist theme and apply CSS class to <html> element for full-page theming
  useEffect(() => {
    localStorage.setItem('ys_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // ---------------------------------------------------------------------------
  // Language State — English ('en') or Hindi ('hi') only, persisted
  // ---------------------------------------------------------------------------
  const [currentLang, setCurrentLang] = useState(() => {
    const saved = localStorage.getItem('ys_lang');
    return saved === 'hi' ? 'hi' : 'en';
  });

  useEffect(() => {
    localStorage.setItem('ys_lang', currentLang);
    document.documentElement.lang = currentLang;
  }, [currentLang]);

  // ---------------------------------------------------------------------------
  // Analytics State
  // High-level platform statistics fetched from backend on mount
  // ---------------------------------------------------------------------------
  const [analytics, setAnalytics] = useState(null);

  // ---------------------------------------------------------------------------
  // Auth State — currently logged-in user (null = guest / not logged in)
  // Set by checking /api/auth/me on mount and on login/register success.
  // ---------------------------------------------------------------------------
  const [authUser, setAuthUser]   = useState(null);   // { email, displayName, userId, role }
  const [authChecked, setAuthChecked] = useState(false); // true after first /me check

  // ---------------------------------------------------------------------------
  // Auth Modal State — show the Login/Register popup
  // ---------------------------------------------------------------------------
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // ---------------------------------------------------------------------------
  // Profile Modal State
  // Controls visibility of the UserProfileManager slide-in panel
  // ---------------------------------------------------------------------------
  const [profileOpen, setProfileOpen] = useState(false);

  // ---------------------------------------------------------------------------
  // Profile Prefill State
  // Holds extracted profile data when user clicks "Start Matching" in profile
  // ---------------------------------------------------------------------------
  const [activeProfileForMatcher, setActiveProfileForMatcher] = useState(null);

  // ---------------------------------------------------------------------------
  // Scheme Finder Section Reference
  // Used to scroll the page to the intake form when CTA buttons are clicked
  // ---------------------------------------------------------------------------
  const schemeFinderRef = useRef(null);

  // ---------------------------------------------------------------------------
  // Lifecycle: Check existing session on mount
  // If the user previously logged in, the browser still holds 'ys_session' cookie
  // ---------------------------------------------------------------------------
  useEffect(() => {
    checkExistingSession();
    fetchAnalytics();
  }, []);

  /**
   * checkExistingSession
   * Calls GET /api/auth/me with credentials to verify the session cookie.
   * Silently sets authUser if still authenticated.
   */
  const checkExistingSession = async () => {
    try {
      const res = await fetch(`${API}/api/auth/me`, { credentials: 'include' });
      const data = await res.json();
      if (data.authenticated && data.user) {
        setAuthUser(data.user);
      }
    } catch (_) {
      // Server offline — stay as guest
    } finally {
      setAuthChecked(true);
    }
  };

  /**
   * handleLogout
   * Calls POST /api/auth/logout, destroys session, resets authUser to null.
   */
  const handleLogout = async () => {
    try {
      await fetch(`${API}/api/auth/logout`, {
        method:      'POST',
        credentials: 'include',
      });
    } catch (_) {/* ignore */}
    setAuthUser(null);
    setProfileOpen(false);
  };

  /**
   * handleAuthSuccess
   * Called by AuthModal when login or registration succeeds.
   * Stores the user in state and opens the profile panel.
   */
  const handleAuthSuccess = (user) => {
    setAuthUser(user);
    setAuthModalOpen(false);
    setProfileOpen(true);
  };

  /**
   * handleOpenProfile
   * Opens the profile modal if logged in, otherwise shows the auth modal.
   */
  const handleOpenProfile = () => {
    if (authUser) {
      setProfileOpen(true);
    } else {
      setAuthModalOpen(true);
    }
  };

  /**
   * fetchAnalytics
   * Calls backend /api/schemes/analytics endpoint.
   * Falls back silently if backend is offline (kiosk/offline demo mode).
   */
  const fetchAnalytics = async () => {
    try {
      const res = await fetch(`${API}/api/schemes/analytics`);
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (err) {
      console.warn('Analytics endpoint offline. Using default platform metrics.');
    }
  };

  /**
   * handleStartFinder
   * Smoothly scrolls the page to the Scheme Finder (SchemeMatcher) section.
   * Called from landing CTAs and footer links.
   */
  const handleStartFinder = () => {
    schemeFinderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /**
   * handleStartMatchingWithProfile
   * Extracts stored profile data and pre-fills the intake form,
   * then scrolls to the Scheme Finder section automatically.
   *
   * @param {Object} profile - User profile data saved in UserProfileManager
   */
  const handleStartMatchingWithProfile = (profile) => {
    setActiveProfileForMatcher({
      name: profile.name,
      age: profile.age,
      gender: profile.gender,
      category: profile.category,
      annual_family_income: profile.annual_family_income,
      education: profile.education,
      current_occupation: profile.current_occupation,
      loan_purpose: 'Start or expand a business',
      project_type: profile.target_business || 'Tailoring unit',
      estimated_cost: profile.estimated_cost || 100000,
      state: profile.state,
      district: profile.district,
      preferred_language: profile.preferred_language,
    });
    setProfileOpen(false); // Close profile modal
    handleStartFinder();   // Scroll to scheme finder
  };

  // ---------------------------------------------------------------------------
  // Render JSX
  // ---------------------------------------------------------------------------
  return (
    /* data-theme attribute drives CSS variable overrides for light/dark mode */
    <div className="app-root" data-theme={theme}>

      {/* ── 1. Sticky Top Navbar ── */}
      <Navbar
        currentLang={currentLang}
        setCurrentLang={setCurrentLang}
        theme={theme}
        setTheme={setTheme}
        onOpenProfile={handleOpenProfile}
        authUser={authUser}
        onLogout={handleLogout}
      />

      {/* ── Auth Modal (Login / Register) ── */}
      {authModalOpen && (
        <AuthModal
          onClose={() => setAuthModalOpen(false)}
          onAuthSuccess={handleAuthSuccess}
        />
      )}

      {/* ── 2. User Profile Modal Overlay ──
          Slide-in side panel containing UserProfileManager.
          Only accessible when logged in.
          Closed via the ✕ button or clicking the dark backdrop. ── */}
      {profileOpen && authUser && (
        <div className="profile-modal-overlay" onClick={() => setProfileOpen(false)}>
          <div
            className="profile-modal-panel glass-card"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              className="profile-modal-close-btn"
              onClick={() => setProfileOpen(false)}
              aria-label="Close profile"
            >
              <X size={20} />
            </button>

            {/* Profile Manager uses authUser.userId to load/save the right profile */}
            <UserProfileManager
              onStartMatchingWithProfile={handleStartMatchingWithProfile}
              currentLang={currentLang}
              userId={authUser.userId}
            />
          </div>
        </div>
      )}

      {/* ── 3. Main Scrollable Page Content ── */}
      <main className="app-main">

        {/* ── Section A: Landing Header ──
            Rich hero section with: mission, how-it-works, about, stats grid.
            The primary above-the-fold impression of the platform. ── */}
        <section id="landing" className="app-section">
          <LandingHeader analytics={analytics} onStartFinder={handleStartFinder} currentLang={currentLang} />
        </section>

        {/* ── Section B: Scheme Finder ──
            The core intake wizard (4-step form → AI match results).
            Shown inline on the main page — no tab navigation needed. ── */}
        <section id="scheme-finder" ref={schemeFinderRef} className="app-section">
          {/* Scheme Finder Section Header */}
          <div className="section-header-block">
            <div className="section-header-icon" style={{ background: 'rgba(99,102,241,0.15)' }}>
              <Sparkles size={22} color="var(--primary)" />
            </div>
            <div>
              <h2 className="section-header-title">
                {currentLang === 'hi' ? 'योजना खोजें' : 'Scheme Finder'}
              </h2>
              <p className="section-header-subtitle">
                {currentLang === 'hi'
                  ? 'नीचे अपना विवरण भरें और हमारा AI आपके लिए सबसे उपयुक्त सरकारी योजनाओं का सुझाव देगा।'
                  : 'Fill in your details below and our AI will match you with the best government schemes.'}
              </p>
            </div>
          </div>

          {/* SchemeMatcher: Handles 4-step stepper + results view internally */}
          <SchemeMatcher
            profileData={activeProfileForMatcher}
            userId={authUser?.userId}
            currentLang={currentLang}
            onLangChange={setCurrentLang}
            /* DocumentChecklist is now embedded inside SchemeResultsView itself */
          />
        </section>

        {/* ── Section C: Analytics Dashboard ──
            Displays national program impact metrics inline below scheme finder.
            Previously was a separate "Analytics" tab. ── */}
        <section id="analytics" className="app-section">
          {/* Analytics Section Header */}
          <div className="section-header-block">
            <div className="section-header-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>
              <BarChart3 size={22} color="var(--accent)" />
            </div>
            <div>
              <h2 className="section-header-title">
                {currentLang === 'hi' ? 'प्लेटफ़ॉर्म प्रभाव और विश्लेषण' : 'Platform Impact & Analytics'}
              </h2>
              <p className="section-header-subtitle">
                {currentLang === 'hi'
                  ? 'राष्ट्रीय कार्यक्रम पहुंच, योजना वितरण और लाभार्थी आंकड़े।'
                  : 'Live national program reach, scheme distribution, and beneficiary metrics.'}
              </p>
            </div>
          </div>

          {/* AnalyticsDashboard: Renders charts and impact stat cards */}
          <AnalyticsDashboard analytics={analytics} currentLang={currentLang} />
        </section>

      </main>

      {/* ── 4. Site Footer ──
          Full-width 4-column footer with brand, links, schemes, contact. ── */}
      <SiteFooter onStartFinder={handleStartFinder} currentLang={currentLang} />

    </div>
  );
}
