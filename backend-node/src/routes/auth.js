/**
 * ==============================================================================
 * Route: auth.js  (Register / Login / Logout / Session Check)
 * Path: backend-node/src/routes/auth.js
 *
 * Endpoints:
 *   POST /api/auth/register  — Create account + auto-create UserProfile
 *   POST /api/auth/login     — Authenticate with Passport-local
 *   POST /api/auth/logout    — Destroy session
 *   GET  /api/auth/me        — Return current authenticated user (session check)
 * ==============================================================================
 */

'use strict';

const express  = require('express');
const passport = require('../services/passport');
const User     = require('../models/User');
const UserProfile = require('../models/UserProfile');
const { isMongoDBConnected } = require('../db/mongodb');

const router = express.Router();

// ---------------------------------------------------------------------------
// Middleware: requireAuth — protect routes that need a logged-in user
// ---------------------------------------------------------------------------
function requireAuth(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) return next();
  res.status(401).json({ error: 'Not authenticated. Please log in.' });
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_REGEX  = /^[A-Za-z\s.'-]+$/;
const PWD_REGEX   = /^(?=.*[A-Za-z])(?=.*\d).{6,128}$/;

// ---------------------------------------------------------------------------
// POST /api/auth/register
// Creates a new User account + auto-generates blank UserProfile for them
// ---------------------------------------------------------------------------
router.post('/register', async (req, res) => {
  const { email, password, displayName } = req.body;
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cleanName  = typeof displayName === 'string' ? displayName.trim() : '';

  // Input validation
  if (!cleanName || cleanName.length < 2 || cleanName.length > 60 || !NAME_REGEX.test(cleanName)) {
    return res.status(422).json({ error: 'Full name must be 2–60 characters and contain letters only.' });
  }
  if (!cleanEmail || cleanEmail.length > 120 || !EMAIL_REGEX.test(cleanEmail)) {
    return res.status(422).json({ error: 'Please enter a valid email address.' });
  }
  if (!password || typeof password !== 'string' || !PWD_REGEX.test(password)) {
    return res.status(422).json({
      error: 'Password must be 6–128 characters and include at least one letter and one number.',
    });
  }

  try {
    // Check for duplicate email
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
    }

    // Create new User document (pre-save hook hashes the password)
    const user = new User({
      email:        cleanEmail,
      passwordHash: password,  // will be hashed by pre-save hook
      displayName:  cleanName,
    });
    await user.save();

    // Auto-create a blank UserProfile linked to this user's email as userId
    const existingProfile = await UserProfile.findOne({ userId: user.userId });
    if (!existingProfile) {
      await UserProfile.create({
        userId:  user.userId,
        name:    user.displayName,
        // Other fields default to schema defaults
      });
    }

    // Log the user in immediately after registration (auto-login)
    req.login(user, (err) => {
      if (err) return res.status(500).json({ error: 'Login after registration failed.' });

      return res.status(201).json({
        message:     'Account created successfully!',
        user: {
          email:       user.email,
          displayName: user.displayName,
          userId:      user.userId,
          role:        user.role,
        },
      });
    });

  } catch (err) {
    console.error('Registration error:', err);
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Email already registered.' });
    }
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// ---------------------------------------------------------------------------
// POST /api/auth/login
// Authenticates via Passport-local and sets an express-session cookie
// ---------------------------------------------------------------------------
router.post('/login', (req, res, next) => {
  const { email, password } = req.body;
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
    return res.status(422).json({ error: 'Please enter a valid email address.' });
  }
  if (!password) {
    return res.status(422).json({ error: 'Password is required.' });
  }

  passport.authenticate('local', (err, user, info) => {
    if (err)   return res.status(500).json({ error: 'Authentication error.' });
    if (!user) return res.status(401).json({ error: info?.message || 'Invalid credentials.' });

    req.login(user, (loginErr) => {
      if (loginErr) return res.status(500).json({ error: 'Session creation failed.' });

      return res.json({
        message: 'Logged in successfully!',
        user: {
          email:       user.email,
          displayName: user.displayName,
          userId:      user.userId,
          role:        user.role,
        },
      });
    });
  })(req, res, next);
});

// ---------------------------------------------------------------------------
// POST /api/auth/logout
// Destroys the express-session and clears the cookie
// ---------------------------------------------------------------------------
router.post('/logout', (req, res) => {
  req.logout((err) => {
    if (err) return res.status(500).json({ error: 'Logout failed.' });
    req.session.destroy(() => {
      res.clearCookie('ys_session');
      res.json({ message: 'Logged out successfully.' });
    });
  });
});

// ---------------------------------------------------------------------------
// GET /api/auth/me
// Returns the currently logged-in user's info (used by frontend on page load)
// Returns 200 with user if authenticated, 401 if not
// ---------------------------------------------------------------------------
router.get('/me', (req, res) => {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ authenticated: false, user: null });
  }
  res.json({
    authenticated: true,
    user: {
      email:       req.user.email,
      displayName: req.user.displayName,
      userId:      req.user.userId,
      role:        req.user.role,
    },
  });
});

module.exports = router;
module.exports.requireAuth = requireAuth;
