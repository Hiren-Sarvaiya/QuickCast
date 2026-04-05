const mongoose = require("mongoose");

const voteSchema = new mongoose.Schema(
  {
    voter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    optionIndex: { type: Number, required: true },
    anonymous: { type: Boolean, default: false },
    votedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const pollSchema = new mongoose.Schema({
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  question: { type: String, required: true },
  options: [
    {
      text: { type: String, required: true },
    },
  ],
  joinCode: { type: String, unique: true },
  showResultsImmediately: { type: Boolean, default: true },
  resultsRevealed: { type: Boolean, default: true },
  votes: [voteSchema],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Poll", pollSchema);
