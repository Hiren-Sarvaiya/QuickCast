const express = require("express");
const crypto = require("crypto");
const Poll = require("../models/Poll");
const User = require("../models/User");
const protect = require("../middleware/authMiddleware");
const { sendOtpEmail } = require("../utils/otpEmail");

const router = express.Router();

const questionRegex = /^.{10,300}$/;
const optionRegex = /^.{1,100}$/;
const joinCodeRegex = /^[A-Z0-9]{6}$/;

function logRouteError(routeName, err) {
  console.error(`[polls] ${routeName} failed`);
  console.error(err);
}

function generateJoinCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i += 1) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

async function generateUniqueJoinCode() {
  let code = generateJoinCode();
  let exists = await Poll.findOne({ joinCode: code });
  while (exists) {
    code = generateJoinCode();
    exists = await Poll.findOne({ joinCode: code });
  }
  return code;
}

function isCreator(poll, userId) {
  return poll.creator.toString() === userId;
}

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function hashOtp(otp) {
  return crypto.createHash("sha256").update(otp).digest("hex");
}

function buildResultPayload(poll) {
  const options = poll.options.map((option, index) => {
    const optionVotes = poll.votes.filter((vote) => vote.optionIndex === index);
    const anonymousCount = optionVotes.filter((vote) => vote.anonymous).length;
    const namedVoters = optionVotes
      .filter((vote) => !vote.anonymous && vote.voter)
      .map((vote) => ({
        username: vote.voter.username,
        votedAt: vote.votedAt,
      }));

    return {
      text: option.text,
      totalVotes: optionVotes.length,
      anonymousCount,
      namedVoters,
    };
  });

  return {
    visible: true,
    question: poll.question,
    creator: poll.creator?.username || "Unknown",
    options,
    totalVotes: poll.votes.length,
  };
}

router.use(protect);

router.post("/", async (req, res) => {
  try {
    const { question, options, showResultsImmediately } = req.body;

    if (!questionRegex.test(question || "")) {
      return res
        .status(400)
        .json({ error: "Question must be 10-300 characters" });
    }

    if (!Array.isArray(options) || options.length < 2 || options.length > 6) {
      return res
        .status(400)
        .json({ error: "Options must be between 2 and 6 items" });
    }

    const cleanedOptions = options.map((opt) =>
      typeof opt === "string" ? opt.trim() : "",
    );
    const invalidOption = cleanedOptions.some((opt) => !optionRegex.test(opt));
    if (invalidOption) {
      return res
        .status(400)
        .json({ error: "Each option must be 1-100 characters" });
    }

    const normalized = cleanedOptions.map((opt) => opt.toLowerCase());
    if (new Set(normalized).size !== normalized.length) {
      return res
        .status(400)
        .json({ error: "Options cannot contain duplicates" });
    }

    if (typeof showResultsImmediately !== "boolean") {
      return res
        .status(400)
        .json({ error: "showResultsImmediately must be boolean" });
    }

    const shouldRevealAtCreation = showResultsImmediately === true;
    const joinCode = await generateUniqueJoinCode();

    const poll = await Poll.create({
      creator: req.user.id,
      question: question.trim(),
      options: cleanedOptions.map((text) => ({ text })),
      joinCode,
      showResultsImmediately: shouldRevealAtCreation,
      resultsRevealed: shouldRevealAtCreation,
    });

    return res.json(poll);
  } catch (err) {
    logRouteError("POST /", err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/my", async (req, res) => {
  try {
    const polls = await Poll.find({ creator: req.user.id }).sort({
      createdAt: -1,
    });
    const payload = polls.map((poll) => ({
      _id: poll._id,
      question: poll.question,
      joinCode: poll.joinCode,
      showResultsImmediately: poll.showResultsImmediately,
      resultsRevealed: poll.resultsRevealed,
      totalVotes: poll.votes.length,
      createdAt: poll.createdAt,
    }));
    return res.json(payload);
  } catch (err) {
    logRouteError("GET /my", err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/join/:code", async (req, res) => {
  try {
    const code = (req.params.code || "").toUpperCase();
    if (!joinCodeRegex.test(code)) {
      return res.status(400).json({ error: "Invalid join code format" });
    }

    const poll = await Poll.findOne({ joinCode: code }).populate(
      "creator",
      "username",
    );
    if (!poll) {
      return res.status(404).json({ error: "Poll not found" });
    }

    const alreadyVoted = poll.votes.some(
      (vote) => vote.voter.toString() === req.user.id,
    );
    const resultsVisible = poll.resultsRevealed;

    return res.json({
      _id: poll._id,
      question: poll.question,
      options: poll.options.map((opt) => ({ text: opt.text })),
      creator: poll.creator?.username || "Unknown",
      showResultsImmediately: poll.showResultsImmediately,
      alreadyVoted,
      resultsVisible,
    });
  } catch (err) {
    logRouteError("GET /join/:code", err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/:id/vote", async (req, res) => {
  try {
    const { optionIndex, anonymous, otp } = req.body;
    const poll = await Poll.findById(req.params.id);

    if (!poll) {
      return res.status(404).json({ error: "Poll not found" });
    }

    if (
      !Number.isInteger(optionIndex) ||
      optionIndex < 0 ||
      optionIndex >= poll.options.length
    ) {
      return res.status(400).json({ error: "Invalid option index" });
    }

    if (typeof anonymous !== "boolean") {
      return res.status(400).json({ error: "anonymous must be boolean" });
    }

    if (!/^\d{6}$/.test(otp || "")) {
      return res.status(400).json({ error: "Valid vote OTP is required" });
    }

    const alreadyVoted = poll.votes.some(
      (vote) => vote.voter.toString() === req.user.id,
    );
    if (alreadyVoted) {
      return res
        .status(400)
        .json({ error: "You have already voted on this poll" });
    }

    const user = await User.findById(req.user.id).select(
      "voteOtpHash voteOtpExpires voteOtpPollId",
    );

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const providedOtpHash = hashOtp(otp);
    const otpValid =
      user.voteOtpHash === providedOtpHash &&
      user.voteOtpExpires &&
      user.voteOtpExpires > new Date() &&
      user.voteOtpPollId &&
      user.voteOtpPollId.toString() === poll._id.toString();

    if (!otpValid) {
      return res.status(400).json({ error: "Vote OTP is invalid or expired" });
    }

    poll.votes.push({
      voter: req.user.id,
      optionIndex,
      anonymous,
      votedAt: new Date(),
    });

    user.voteOtpHash = undefined;
    user.voteOtpExpires = undefined;
    user.voteOtpPollId = undefined;

    await Promise.all([poll.save(), user.save()]);
    return res.json({
      message: "Vote cast successfully",
      resultsRevealed: poll.resultsRevealed,
    });
  } catch (err) {
    logRouteError("POST /:id/vote", err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/:id/vote/request-otp", async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);

    if (!poll) {
      return res.status(404).json({ error: "Poll not found" });
    }

    const alreadyVoted = poll.votes.some(
      (vote) => vote.voter.toString() === req.user.id,
    );
    if (alreadyVoted) {
      return res
        .status(400)
        .json({ error: "You have already voted on this poll" });
    }

    const user = await User.findById(req.user.id).select("email isEmailVerified");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (user.isEmailVerified === false) {
      return res
        .status(403)
        .json({ error: "Please verify your account email before voting" });
    }

    const otp = generateOtp();
    user.voteOtpHash = hashOtp(otp);
    user.voteOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
    user.voteOtpPollId = poll._id;

    try {
      await sendOtpEmail({
        to: user.email,
        subject: "QuickCast vote OTP",
        otp,
        purpose: "casting your vote",
        expiresMinutes: 10,
      });
    } catch (mailErr) {
      logRouteError("POST /:id/vote/request-otp (sendOtpEmail)", mailErr);
      return res.status(500).json({ error: "Failed to send vote OTP email" });
    }

    await user.save();

    return res.json({ message: "Vote OTP sent to your email" });
  } catch (err) {
    logRouteError("POST /:id/vote/request-otp", err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id/results", async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id)
      .populate("votes.voter", "username")
      .populate("creator", "username");

    if (!poll) {
      return res.status(404).json({ error: "Poll not found" });
    }

    const creatorAccess = isCreator(poll, req.user.id);
    const voterAccess = poll.votes.some((vote) => {
      if (!vote.voter) {
        return false;
      }

      if (vote.voter._id) {
        return vote.voter._id.toString() === req.user.id;
      }

      return vote.voter.toString() === req.user.id;
    });

    if (!creatorAccess && !voterAccess) {
      return res.status(403).json({ error: "Not allowed to view results" });
    }

    if (!creatorAccess && !poll.resultsRevealed) {
      return res.json({
        visible: false,
        creator: poll.creator?.username || "Unknown",
        message: "Results not revealed yet",
      });
    }

    const payload = buildResultPayload(poll);
    payload.resultsRevealed = poll.resultsRevealed;
    payload.showResultsImmediately = poll.showResultsImmediately;
    payload.isCreator = creatorAccess;

    return res.json(payload);
  } catch (err) {
    logRouteError("GET /:id/results", err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.patch("/:id/reveal", async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);

    if (!poll) {
      return res.status(404).json({ error: "Poll not found" });
    }

    if (!isCreator(poll, req.user.id)) {
      return res.status(403).json({ error: "Only creator can reveal results" });
    }

    poll.resultsRevealed = true;
    await poll.save();

    return res.json({ message: "Results revealed" });
  } catch (err) {
    logRouteError("PATCH /:id/reveal", err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);

    if (!poll) {
      return res.status(404).json({ error: "Poll not found" });
    }

    if (!isCreator(poll, req.user.id)) {
      return res.status(403).json({ error: "Only creator can delete poll" });
    }

    await Poll.findByIdAndDelete(req.params.id);
    return res.json({ message: "Poll deleted" });
  } catch (err) {
    logRouteError("DELETE /:id", err);
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
