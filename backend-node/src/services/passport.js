/**
 * ==============================================================================
 * Service: passport.js  (Passport-local Authentication Configuration)
 * Path: backend-node/src/services/passport.js
 *
 * Configures:
 *   1. LocalStrategy  — email + password verification against MongoDB
 *   2. serializeUser  — store only user._id in session
 *   3. deserializeUser — load full User doc from DB on each request
 * ==============================================================================
 */

'use strict';

const passport      = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User          = require('../models/User');

// ---------------------------------------------------------------------------
// 1. LocalStrategy
//    field names: "email" and "password" (sent from the login form)
// ---------------------------------------------------------------------------
passport.use(new LocalStrategy(
  { usernameField: 'email', passwordField: 'password' },
  async (email, password, done) => {
    try {
      const user = await User.findOne({ email: email.toLowerCase().trim() });
      if (!user) {
        return done(null, false, { message: 'No account found with that email.' });
      }

      const isMatch = await user.verifyPassword(password);
      if (!isMatch) {
        return done(null, false, { message: 'Incorrect password.' });
      }

      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }
));

// ---------------------------------------------------------------------------
// 2. serializeUser — decide what to save in the session cookie
//    We store just the MongoDB _id string (minimal session payload)
// ---------------------------------------------------------------------------
passport.serializeUser((user, done) => {
  done(null, user._id.toString());
});

// ---------------------------------------------------------------------------
// 3. deserializeUser — runs on every authenticated request
//    Looks up the user by _id stored in the session
// ---------------------------------------------------------------------------
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id).select('-passwordHash');
    done(null, user);
  } catch (err) {
    done(err);
  }
});

module.exports = passport;
