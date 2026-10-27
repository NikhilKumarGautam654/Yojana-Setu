/**
 * ==============================================================================
 * Model: User (Authentication Schema)
 * Path: backend-node/src/models/User.js
 *
 * Purpose:
 *   Stores registered user credentials (email + hashed password) and
 *   a reference to the associated UserProfile via userId.
 *   Passwords are NEVER stored in plain text — bcryptjs hashes them.
 * ==============================================================================
 */

'use strict';

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  // Unique email used as login username
  email: {
    type:     String,
    required: true,
    unique:   true,
    lowercase: true,
    trim:     true,
    index:    true,
  },

  // Hashed password (bcrypt, 12 rounds)
  passwordHash: {
    type:     String,
    required: true,
  },

  // Display name shown in the UI navbar
  displayName: {
    type:    String,
    default: 'Beneficiary',
    trim:    true,
  },

  // Unique ID linking this auth account → UserProfile document
  // Defaults to email so existing profiles keyed by email still work
  userId: {
    type:    String,
    unique:  true,
    index:   true,
  },

  // Role for future admin expansion
  role: {
    type:    String,
    enum:    ['user', 'admin'],
    default: 'user',
  },
}, {
  timestamps: true,
  collection: 'users',
});

// ---------------------------------------------------------------------------
// Pre-save hook: Set userId and hash password before saving
// ---------------------------------------------------------------------------
UserSchema.pre('save', async function () {
  if (!this.userId) {
    this.userId = this.email;
  }
  if (this.isModified('passwordHash')) {
    this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  }
});

// ---------------------------------------------------------------------------
// Instance Method: Verify submitted plain-text password against stored hash
// ---------------------------------------------------------------------------
UserSchema.methods.verifyPassword = function (plaintext) {
  return bcrypt.compare(plaintext, this.passwordHash);
};

module.exports = mongoose.models.User || mongoose.model('User', UserSchema);
