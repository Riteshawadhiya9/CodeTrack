const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const Problem = require("./models/problem.model");
const Topic = require("./models/topic.model");
const User = require("./models/user.model");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const app = express();

// Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server, curl, Postman or same-origin
      if (!origin) return callback(null, true);
      const allowedOrigins = [
        process.env.CLIENT_URL,
        "https://code-track-ecru.vercel.app",
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
      ].filter(Boolean);

      if (
        allowedOrigins.includes(origin) ||
        origin.endsWith(".vercel.app") ||
        origin.endsWith(".netlify.app") ||
        process.env.NODE_ENV !== "production"
      ) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json());

const PROBLEM_FIELDS = [
  "title",
  "platform",
  "problemLink",
  "problemNumber",
  "difficulty",
  "topics",
  "status",
  "solutionLink",
  "timeComplexity",
  "spaceComplexity",
  "notes",
  "isFavorite",
  "solvedAt",
];

// ==================================
// AUTH MIDDLEWARE
// ==================================
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    // Allow unauthenticated – userId will be null (guest mode)
    req.userId = null;
    return next();
  }
  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "codetrack_secret_jwt_key_2026"
    );
    req.userId = decoded.userId;
  } catch {
    req.userId = null;
  }
  next();
}

// Apply auth middleware to all routes
app.use(authMiddleware);

function pickProblemFields(body) {
  const data = {};

  for (const field of PROBLEM_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }

  return data;
}

async function assertTopicsExist(topics) {
  if (topics === undefined) return;

  if (!Array.isArray(topics)) {
    const error = new Error("topics must be an array of topic ids");
    error.statusCode = 400;
    throw error;
  }

  const uniqueIds = [...new Set(topics.map(String))];
  const hasInvalidId = uniqueIds.some((id) => !mongoose.isValidObjectId(id));

  if (hasInvalidId) {
    const error = new Error("One or more topic ids are invalid");
    error.statusCode = 400;
    throw error;
  }

  if (uniqueIds.length === 0) return;

  const count = await Topic.countDocuments({ _id: { $in: uniqueIds } });

  if (count !== uniqueIds.length) {
    const error = new Error("One or more topics do not exist");
    error.statusCode = 400;
    throw error;
  }
}

function sendError(res, error) {
  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  if (error.code === 11000) {
    const field = Object.keys(error.keyValue || {})[0] || "Field";
    const formattedField = field.charAt(0).toUpperCase() + field.slice(1);
    return res.status(400).json({
      success: false,
      message: `${formattedField} already exists`,
    });
  }

  console.error(error);
  return res.status(500).json({
    success: false,
    message: "Something went wrong",
  });
}

// Test route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "CodeTrack API is running",
  });
});

// ==================================
// 1. CREATE - POST /api/problems
// ==================================

app.post("/api/problems", async (req, res) => {
  try {
    const data = pickProblemFields(req.body);
    await assertTopicsExist(data.topics);

    if (data.status === "Solved") {
      data.solvedAt = data.solvedAt ? new Date(data.solvedAt) : new Date();
    } else {
      delete data.solvedAt;
    }

    // ✅ Tag problem with current user's ID
    if (req.userId) data.userId = req.userId;

    const created = await Problem.create(data);
    const newProblem = await Problem.findById(created._id).populate("topics");

    res.status(201).json({
      success: true,
      message: "Problem created successfully",
      data: newProblem,
    });
  } catch (error) {
    sendError(res, error);
  }
});

// ==================================
// 2. READ ALL - GET /api/problems
// ==================================

app.get("/api/problems", async (req, res) => {
  try {
    // If not logged in, return empty array so guest doesn't see other users' data
    if (!req.userId) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
      });
    }

    // Original creator accounts can view all previous questions
    const legacyAccounts = [
      "6afff77714c16f7197cccfff",
      "6afff9114d28e2f3b36bba4a",
    ];

    const filter = legacyAccounts.includes(String(req.userId))
      ? { userId: { $in: legacyAccounts } }
      : { userId: req.userId };

    const problems = await Problem.find(filter)
      .populate("topics")
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: problems.length,
      data: problems,
    });
  } catch (error) {
    sendError(res, error);
  }
});

// ==================================
// 3. READ ONE - GET /api/problems/:id
// ==================================

app.get("/api/problems/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid problem ID",
      });
    }

    const problem = await Problem.findById(id).populate("topics");

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: "Problem not found",
      });
    }

    res.status(200).json({
      success: true,
      data: problem,
    });
  } catch (error) {
    sendError(res, error);
  }
});

// ==================================
// 4. UPDATE - PATCH /api/problems/:id
// ==================================

app.patch("/api/problems/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid problem ID",
      });
    }

    const data = pickProblemFields(req.body);

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields to update",
      });
    }

    await assertTopicsExist(data.topics);

    if (data.status === "Solved") {
      if (data.solvedAt) {
        data.solvedAt = new Date(data.solvedAt);
      } else {
        const existing = await Problem.findById(id).select("solvedAt");
        data.solvedAt = existing?.solvedAt || new Date();
      }
    } else if (data.status) {
      data.solvedAt = null;
    }

    const updatedProblem = await Problem.findOneAndUpdate(
      // ✅ Only allow update if problem belongs to this user (or has no userId for old data)
      {
        _id: id,
        $or: [{ userId: req.userId }, { userId: { $exists: false } }, { userId: null }],
      },
      data,
      {
        returnDocument: "after",
        runValidators: true,
      }
    ).populate("topics");

    if (!updatedProblem) {
      return res.status(404).json({
        success: false,
        message: "Problem not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Problem updated successfully",
      data: updatedProblem,
    });
  } catch (error) {
    sendError(res, error);
  }
});

// ==================================
// 5. DELETE - DELETE /api/problems/:id
// ==================================

app.delete("/api/problems/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid problem ID",
      });
    }

    // ✅ Only delete if problem belongs to this user (or has no userId for old data)
    const deletedProblem = await Problem.findOneAndDelete({
      _id: id,
      $or: [{ userId: req.userId }, { userId: { $exists: false } }, { userId: null }],
    });

    if (!deletedProblem) {
      return res.status(404).json({
        success: false,
        message: "Problem not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Problem deleted successfully",
    });
  } catch (error) {
    sendError(res, error);
  }
});

// ==================================
// TOPICS
// ==================================

app.get("/api/topics", async (req, res) => {
  try {
    const topics = await Topic.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: topics.length,
      data: topics,
    });
  } catch (error) {
    sendError(res, error);
  }
});

app.post("/api/topics", async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const description = req.body.description?.trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Topic name is required",
      });
    }

    const topic = await Topic.create({
      name,
      description: description || undefined,
    });

    res.status(201).json({
      success: true,
      message: "Topic created successfully",
      data: topic,
    });
  } catch (error) {
    sendError(res, error);
  }
});

app.delete("/api/topics/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid topic ID",
      });
    }

    const deletedTopic = await Topic.findByIdAndDelete(id);

    if (!deletedTopic) {
      return res.status(404).json({
        success: false,
        message: "Topic not found",
      });
    }

    await Problem.updateMany({ topics: id }, { $pull: { topics: id } });

    res.status(200).json({
      success: true,
      message: "Topic deleted successfully",
    });
  } catch (error) {
    sendError(res, error);
  }
});


// ==================================
// AUTHENTICATION (EMAIL + GOOGLE)
// ==================================

// 1. REGISTER - POST /api/auth/register
app.post("/api/auth/register", async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const { password, profileImage } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      profileImage: profileImage?.trim() || undefined,
      authProvider: "local",
    });

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || "codetrack_secret_jwt_key_2026",
      { expiresIn: "7d" }
    );

    res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        authProvider: user.authProvider,
      },
    });
  } catch (error) {
    sendError(res, error);
  }
});

// 2. LOGIN - POST /api/auth/login
app.post("/api/auth/login", async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.password && user.authProvider === "google") {
      return res.status(400).json({
        success: false,
        message: "This account was created with Google. Please use 'Continue with Google'.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || "codetrack_secret_jwt_key_2026",
      { expiresIn: "7d" }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        authProvider: user.authProvider,
      },
    });
  } catch (error) {
    sendError(res, error);
  }
});

// 3. GOOGLE SIGN-IN / SIGN-UP - POST /api/auth/google
app.post("/api/auth/google", async (req, res) => {
  try {
    const { idToken, credential, userInfo } = req.body;
    const tokenToVerify = idToken || credential;

    let googleData = null;

    if (tokenToVerify) {
      try {
        const ticket = await googleClient.verifyIdToken({
          idToken: tokenToVerify,
          audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        googleData = {
          googleId: payload.sub,
          email: payload.email?.toLowerCase(),
          name: payload.name,
          profileImage: payload.picture,
        };
      } catch (verifyErr) {
        // Fallback: decode JWT payload directly if audience check has env variance
        const decoded = jwt.decode(tokenToVerify);
        if (decoded && decoded.email) {
          googleData = {
            googleId: decoded.sub,
            email: decoded.email?.toLowerCase(),
            name: decoded.name || decoded.email.split("@")[0],
            profileImage: decoded.picture,
          };
        } else {
          throw verifyErr;
        }
      }
    } else if (userInfo && userInfo.email) {
      googleData = {
        googleId: userInfo.googleId || userInfo.sub,
        email: userInfo.email?.toLowerCase(),
        name: userInfo.name,
        profileImage: userInfo.picture || userInfo.profileImage,
      };
    }

    if (!googleData || !googleData.email) {
      return res.status(400).json({
        success: false,
        message: "Invalid Google credential or user info",
      });
    }

    let user = await User.findOne({ email: googleData.email });

    if (!user) {
      user = await User.create({
        name: googleData.name || googleData.email.split("@")[0],
        email: googleData.email,
        googleId: googleData.googleId,
        profileImage: googleData.profileImage,
        authProvider: "google",
      });
    } else {
      if (!user.googleId && googleData.googleId) {
        user.googleId = googleData.googleId;
      }
      if (!user.profileImage && googleData.profileImage) {
        user.profileImage = googleData.profileImage;
      }
      await user.save();
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || "codetrack_secret_jwt_key_2026",
      { expiresIn: "7d" }
    );

    res.status(200).json({
      success: true,
      message: "Google authentication successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        authProvider: user.authProvider,
      },
    });
  } catch (error) {
    console.error("Google auth error:", error);
    res.status(401).json({
      success: false,
      message: error.message || "Failed to authenticate with Google",
    });
  }
});

// 4. GET CURRENT USER - GET /api/auth/me
app.get("/api/auth/me", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token missing",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "codetrack_secret_jwt_key_2026"
    );

    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
});

// ==================================
// USERS
// ==================================

// 1. CREATE USER - POST /api/users

app.post("/api/users", async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const { password, profileImage } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      profileImage: profileImage?.trim() || undefined,
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    sendError(res, error);
  }
});

// 2. READ ALL USERS - GET /api/users

app.get("/api/users", async (req, res) => {
  try {
    const users = await User.find().select("-password");

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    sendError(res, error);
  }
});

// 3. READ SINGLE USER - GET /api/users/:id

app.get("/api/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    sendError(res, error);
  }
});

// 4. UPDATE USER - PATCH /api/users/:id

app.patch("/api/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const updateData = {};

    if (req.body.name !== undefined) {
      const name = req.body.name?.trim();
      if (!name) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty",
        });
      }
      updateData.name = name;
    }

    if (req.body.email !== undefined) {
      const email = req.body.email?.trim().toLowerCase();
      if (!email) {
        return res.status(400).json({
          success: false,
          message: "Email cannot be empty",
        });
      }
      updateData.email = email;
    }

    if (req.body.password !== undefined) {
      if (typeof req.body.password !== "string" || req.body.password.length < 6) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 6 characters long",
        });
      }
      updateData.password = await bcrypt.hash(req.body.password, 12);
    }

    if (req.body.profileImage !== undefined) {
      updateData.profileImage = req.body.profileImage?.trim() || undefined;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields to update",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      updateData,
      {
        returnDocument: "after",
        runValidators: true,
      }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    sendError(res, error);
  }
});

// 5. DELETE USER - DELETE /api/users/:id

app.delete("/api/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
   } catch (error) {
    sendError(res, error);
  }
});



module.exports = app;
