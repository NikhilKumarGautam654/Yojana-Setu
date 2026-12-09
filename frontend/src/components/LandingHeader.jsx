/**
 * ==============================================================================
 * Component: LandingHeader (लैंडिंग हेडर - वेबसाइट परिचय एवं मिशन सेक्शन)
 * Path: frontend/src/components/LandingHeader.jsx
 *
 * Purpose:
 * Renders the rich above-the-fold hero section on the main page of Yojana Setu.
 * This section replaces the old HeroBanner and provides full context about:
 *  1. What Yojana Setu is (platform purpose, mission statement).
 *  2. Who it helps (SC/ST, OBC, Women, PwD, Minorities, Artisans).
 *  3. How it works (3-step flow: Fill Form → AI Matches → Apply).
 *  4. Live platform metrics (indexed schemes, loan range, algorithm, languages).
 *  5. Offline awareness alert if browser has no internet.
 *
 * Key Features:
 * - Ambient glow blobs for a premium glassmorphism look.
 * - Animated "How It Works" 3-step flow diagram.
 * - Stats grid showing verified platform metrics.
 * - Offline detection via useOnlineStatus hook.
 * - "Check Eligibility" CTA scrolls directly to the Scheme Finder section.
 * ==============================================================================
 */

import React from 'react';
import {
  Target, Award, Zap, ShieldCheck, TrendingUp, WifiOff,
  ArrowRight, Users, FileCheck, CheckCircle2, BookOpen,
  IndianRupee,
} from 'lucide-react';
import useOnlineStatus from '../utils/useOnlineStatus';

export default function LandingHeader({ analytics, onStartFinder, currentLang = 'en' }) {
  const isHi = currentLang === 'hi';
  // ---------------------------------------------------------------------------
  // Online/Offline Connectivity Detection
  // Used to gracefully warn about AI features requiring internet
  // ---------------------------------------------------------------------------
  const isOnline = useOnlineStatus();

  // ---------------------------------------------------------------------------
  // Platform Statistics Configuration
  // Values default to hardcoded fallback when backend analytics is unavailable
  // ---------------------------------------------------------------------------
  const stats = [
    {
      icon: ShieldCheck,
      label: isHi ? 'सत्यापित योजनाएं' : 'Verified Schemes Indexed',
      value: analytics?.total_schemes || '16+',
      subtext: isHi
        ? 'NSFDC, NSTFDC, NBCFDC, NMDFC, PMEGP एवं केंद्रीय योजनाएं'
        : 'NSFDC, NSTFDC, NBCFDC, NMDFC, PMEGP & Central Schemes',
      color: 'var(--accent)',
    },
    {
      icon: IndianRupee,
      label: isHi ? 'अधिकतम ऋण सीमा' : 'Max Loan Coverage',
      value: isHi ? '₹1 करोड़ तक' : 'Up to ₹1 Crore',
      subtext: isHi
        ? '4% – 8% रियायती ब्याज दर और 35% तक पूंजी सब्सिडी'
        : 'Concessional interest rates 4% – 8% & up to 35% capital subsidy',
      color: 'var(--accent-cyan)',
    },
    {
      icon: Award,
      label: isHi ? 'मिलान एल्गोरिदम' : 'Matching Algorithm',
      value: 'Random Forest ML',
      subtext: isHi
        ? '70% वैधानिक नियम जांच + 30% व्यवसाय प्रासंगिकता'
        : '70% Statutory Rule Verification + 30% Semantic Business Relevance',
      color: 'var(--primary)',
    },
    {
      icon: Zap,
      label: isHi ? 'समर्थित भाषाएं' : 'Languages Supported',
      value: isHi ? '2 भाषाएं (EN / HI)' : '2 Languages (EN / HI)',
      subtext: isHi ? 'अंग्रेजी और हिन्दी (English & Hindi)' : 'English & हिन्दी (Hindi)',
      color: 'var(--accent-pink)',
    },
  ];

  // ---------------------------------------------------------------------------
  // Beneficiary Community Tags
  // Shows which communities this platform directly serves
  // ---------------------------------------------------------------------------
  const communities = isHi
    ? [
        'अनुसूचित जाति (SC)',
        'अनुसूचित जनजाति (ST)',
        'अन्य पिछड़ा वर्ग (OBC)',
        'महिला उद्यमी',
        'दिव्यांगजन (PwD)',
        'अल्पसंख्यक वर्ग',
        'कारीगर व बुनकर',
        'सूक्ष्म उद्यम',
      ]
    : [
        'Scheduled Caste (SC)',
        'Scheduled Tribe (ST)',
        'OBC Beneficiaries',
        'Women Entrepreneurs',
        'Persons with Disability (PwD)',
        'Minorities',
        'Artisans & Weavers',
        'Micro Enterprises',
      ];

  // ---------------------------------------------------------------------------
  // "How It Works" 3-Step Process Flow
  // ---------------------------------------------------------------------------
  const steps = [
    {
      number: '01',
      icon: FileCheck,
      title: isHi ? 'पात्रता फॉर्म भरें' : 'Fill the Eligibility Form',
      desc: isHi
        ? 'अपनी पृष्ठभूमि, आय और व्यवसाय योजना के बारे में 4-चरणीय आसान प्रश्नावली भरें।'
        : 'Answer a simple 4-step questionnaire about your background, income, and business plan.',
      color: 'var(--primary)',
    },
    {
      number: '02',
      icon: Target,
      title: isHi ? 'AI योजनाओं का मिलान करेगा' : 'AI Matches Your Schemes',
      desc: isHi
        ? 'हमारा Random Forest ML इंजन 16+ सरकारी योजनाओं का मूल्यांकन कर शीर्ष योजनाएं सुझाता है।'
        : 'Our Random Forest ML engine evaluates 16+ government schemes and ranks them by suitability score.',
      color: 'var(--accent-cyan)',
    },
    {
      number: '03',
      icon: BookOpen,
      title: isHi ? 'विवरण देखें और आवेदन करें' : 'View & Apply for Scheme',
      desc: isHi
        ? 'जरूरी दस्तावेज, EMI कैलकुलेटर और नजदीकी बैंक शाखा एक ही स्थान पर देखें।'
        : 'See required documents, EMI calculator, and nearest loan disbursement partners — all in one place.',
      color: 'var(--accent)',
    },
  ];

  // ---------------------------------------------------------------------------
  // Render JSX
  // ---------------------------------------------------------------------------
  return (
    <div className="landing-header-wrapper">

      {/* ── Offline Warning Banner ──
          Amber-colored notice displayed only when browser detects no internet.
          Scheme Finder continues to work offline via client-side fallback. ── */}
      {!isOnline && (
        <div className="hero-offline-banner">
          <WifiOff size={18} />
          <span>
            <strong>You are offline.</strong> The Scheme Finder form, EMI calculator,
            and Document Checklist remain fully functional. AI explanation (Google Gemini)
            will resume automatically when internet is restored.
          </span>
        </div>
      )}

      {/* ──────────────────────────────────────────
          SECTION 1: HERO HEADLINE & MISSION
          Full-width glass card with ambient glow blobs
      ────────────────────────────────────────── */}
      <div className="glass-card landing-hero-card">
        {/* Ambient Glow Backdrop — decorative positioned blobs */}
        <div className="hero-glow-blob-1" />
        <div className="hero-glow-blob-2" />

        <div className="hero-relative-content">
          {/* Platform Badge Pill */}
          <div className="hero-subtitle-badge">
            <Zap size={14} color="var(--primary)" />
            <span>
              {isHi
                ? 'AI-संचालित लाभार्थी योजना मंच — सरकारी कल्याण पहल'
                : 'AI-Driven SC Beneficiary Scheme Platform — Government Welfare Initiative'}
            </span>
          </div>

          {/* Main Hero Headline */}
          <h2 className="hero-main-title">
            {isHi ? (
              <>
                <span className="gradient-text">वंचित समुदायों</span> और सरकारी वित्तीय योजनाओं के बीच की दूरी को जोड़ना
              </>
            ) : (
              <>
                Bridging the Gap Between{' '}
                <span className="gradient-text">Marginalized Communities</span>{' '}
                &amp; Government Financial Schemes
              </>
            )}
          </h2>

          {/* Mission Statement Paragraph */}
          <p className="hero-main-description">
            {isHi ? (
              <>
                <strong>योजना सेतु (Yojana Setu)</strong> एक AI-सक्षम मंच है जो भारत के वंचित समुदायों को
                सरकारी रियायती ऋण योजनाओं, पूंजी सब्सिडी और वित्तीय समावेशन कार्यक्रमों से जोड़ता है। हमारा{' '}
                <strong>Random Forest ML</strong> इंजन आपकी प्रोफ़ाइल का 16+ सत्यापित योजनाओं से मिलान कर
                सटीक ऋण सीमा, ब्याज दर और दस्तावेज़ सूची आपकी अपनी भाषा में प्रस्तुत करता है।
              </>
            ) : (
              <>
                <strong>Yojana Setu (योजना सेतु)</strong> — meaning &quot;Scheme Bridge&quot; — is an
                AI-powered platform that connects India&apos;s most underserved communities with
                government-backed concessional loan schemes, capital subsidies, and financial
                inclusion programs. We use a <strong>Random Forest ML</strong> engine that
                evaluates your profile against 16+ verified schemes and delivers instant,
                ranked recommendations with precise loan limits, interest rates, and document
                checklists — in your own language.
              </>
            )}
          </p>

          {/* ── Who We Help: Community Tag Pills ── */}
          <div className="landing-communities-row">
            <span className="landing-section-label">
              <Users size={14} /> {isHi ? 'हम किनकी सेवा करते हैं:' : 'Who We Serve:'}
            </span>
            <div className="landing-tags-wrap">
              {communities.map((tag) => (
                <span key={tag} className="landing-community-tag">
                  <CheckCircle2 size={12} color="var(--accent)" />
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* CTA Button — scrolls/reveals the Scheme Finder section */}
          <div className="hero-cta-group">
            <button className="btn-primary landing-cta-btn" onClick={onStartFinder}>
              <Target size={18} />
              <span>{isHi ? 'अपनी पात्रता जांचें — अभी शुरू करें' : 'Check Your Eligibility — Start Now'}</span>
              <ArrowRight size={16} />
            </button>
          </div>

          {/* ── Platform Statistics Grid: 4 metric cards ── */}
          <div className="hero-stats-grid">
            {stats.map((st, idx) => {
              const Icon = st.icon;
              return (
                <div key={idx} className="hero-stat-card">
                  <div className="hero-stat-header">
                    <div className="hero-stat-icon-wrapper">
                      <Icon size={20} color={st.color} />
                    </div>
                    <span className="hero-stat-label">{st.label}</span>
                  </div>
                  <div className="hero-stat-value">{st.value}</div>
                  <div className="hero-stat-subtext">{st.subtext}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ──────────────────────────────────────────
          SECTION 2: HOW IT WORKS (3-step flow)
          Horizontal step diagram explaining the user journey
      ────────────────────────────────────────── */}
      <div className="landing-how-section">
        <h3 className="landing-section-title">{isHi ? 'योजना सेतु कैसे काम करता है' : 'How Yojana Setu Works'}</h3>
        <p className="landing-section-subtitle">
          {isHi
            ? '3 मिनट से भी कम समय में पात्रता जांच से योजना मिलान तक — बिना किसी जटिल कागजी भाषा के।'
            : 'From eligibility check to scheme match in under 3 minutes — no paperwork, no jargon.'}
        </p>

        <div className="landing-steps-grid">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={idx} className="landing-step-card glass-card">
                {/* Step Number Badge */}
                <div className="landing-step-number" style={{ color: step.color }}>
                  {step.number}
                </div>

                {/* Icon Circle */}
                <div className="landing-step-icon-wrap" style={{ borderColor: step.color }}>
                  <Icon size={28} color={step.color} />
                </div>

                <h4 className="landing-step-title">{step.title}</h4>
                <p className="landing-step-desc">{step.desc}</p>

                {/* Connector arrow between steps (hidden on last) */}
                {idx < steps.length - 1 && (
                  <div className="landing-step-arrow">
                    <ArrowRight size={20} color="var(--text-subtle)" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ──────────────────────────────────────────
          SECTION 3: ABOUT THE PLATFORM
          Rich narrative about the project's purpose and impact
      ────────────────────────────────────────── */}
      <div className="glass-card landing-about-card">
        <div className="landing-about-grid">
          {/* Left: About text */}
          <div className="landing-about-text">
            <h3 className="landing-section-title">{isHi ? 'योजना सेतु के बारे में' : 'About Yojana Setu'}</h3>
            {isHi ? (
              <>
                <p>
                  योजना सेतु भारत के वित्तीय समावेशन तंत्र में अंतिम व्यक्ति तक जानकारी पहुंचाने के लिए बनाया गया है।
                  हजारों पात्र लाभार्थी — SC/ST समुदाय, महिला उद्यमी, दिव्यांग और कारीगर — भाषा और जटिल नियमों के कारण
                  सरकारी रियायती ऋण योजनाओं से वंचित रह जाते हैं।
                </p>
                <p style={{ marginTop: '1rem' }}>
                  <strong>Machine Learning (Random Forest)</strong> और <strong>वैधानिक पात्रता नियमों</strong> को मिलाकर
                  यह मंच आपकी प्रोफ़ाइल को NSFDC, NSTFDC, NBCFDC, NMDFC और PMEGP की उपयुक्त योजनाओं से जोड़ता है और
                  अंग्रेजी व हिन्दी दोनों में सरल जानकारी देता है।
                </p>
                <p style={{ marginTop: '1rem' }}>
                  यह प्लेटफॉर्म नज़दीकी बैंक शाखाओं और राज्य चैनलाइजिंग एजेंसियों (SCAs) का मार्ग भी मानचित्र पर दिखाता है।
                </p>
              </>
            ) : (
              <>
                <p>
                  Yojana Setu was built to solve a critical last-mile delivery problem in India's
                  financial inclusion ecosystem. Thousands of eligible beneficiaries — SC/ST
                  communities, women micro-entrepreneurs, PwD individuals, artisans — remain
                  unaware of or unable to access concessional government loan schemes due to
                  language barriers, complex documentation, and lack of guidance.
                </p>
                <p style={{ marginTop: '1rem' }}>
                  By combining <strong>Machine Learning (Random Forest)</strong> with{' '}
                  <strong>rule-based statutory eligibility verification</strong>, this platform
                  automatically maps a user's profile to the most suitable scheme from NSFDC,
                  NSTFDC, NBCFDC, NMDFC, PMEGP, and other central welfare programs — and explains
                  it clearly in both English and Hindi (हिन्दी).
                </p>
                <p style={{ marginTop: '1rem' }}>
                  The platform also routes users to the nearest channel partner banks and
                  State Channelizing Agencies (SCAs) with live NPA ratios and distance estimates,
                  making the application process as seamless as possible even for first-time applicants.
                </p>
              </>
            )}
          </div>

          {/* Right: Impact stats */}
          <div className="landing-about-impact">
            <div className="landing-impact-card">
              <TrendingUp size={32} color="var(--accent)" />
              <div className="landing-impact-num">{isHi ? '₹1 करोड़' : '₹1 Crore'}</div>
              <div className="landing-impact-label">{isHi ? 'प्रति लाभार्थी अधिकतम ऋण सीमा' : 'Maximum Loan Coverage per Beneficiary'}</div>
            </div>
            <div className="landing-impact-card">
              <ShieldCheck size={32} color="var(--accent-cyan)" />
              <div className="landing-impact-num">16+</div>
              <div className="landing-impact-label">{isHi ? 'सत्यापित सरकारी योजनाएं' : 'Verified Government Schemes Indexed'}</div>
            </div>
            <div className="landing-impact-card">
              <Users size={32} color="var(--accent-pink)" />
              <div className="landing-impact-num">8+</div>
              <div className="landing-impact-label">{isHi ? 'लाभान्वित समुदाय' : 'Marginalized Communities Served'}</div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
