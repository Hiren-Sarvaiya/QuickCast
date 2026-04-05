const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, lowercase: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  isEmailVerified: { type: Boolean, default: false },
  registrationOtpHash: { type: String },
  registrationOtpExpires: { type: Date },
  passwordResetOtpHash: { type: String },
  passwordResetOtpExpires: { type: Date },
  voteOtpHash: { type: String },
  voteOtpExpires: { type: Date },
  voteOtpPollId: { type: mongoose.Schema.Types.ObjectId, ref: 'Poll' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
