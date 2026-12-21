const router = require("express").Router();

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const crypto = require("crypto");

const User = require("../models/User");
const auth = require("../middleware/auth");

// =====================================================
// EMAIL CONFIGURATION
// =====================================================

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// =====================================================
// OTP GENERATION + HASH
// =====================================================

const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

const hashOTP = (otp) => {
  return crypto
    .createHash("sha256")
    .update(otp)
    .digest("hex");
};

// =====================================================
// SANITIZE USER
// =====================================================

const sanitize = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  bloodGroup: user.bloodGroup,
  city: user.city,
  state: user.state,
  age: user.age,
  gender: user.gender,
  role: user.role,
  isAvailable: user.isAvailable,
  isEmailVerified: user.isEmailVerified,
});

// =====================================================
// REGISTER
// =====================================================

router.post("/register", async (req, res) => {
  let createdUser = null;

  try {
    const {
      name,
      email,
      password,
      phone,
      bloodGroup,
      city,
      state,
      age,
      gender,
    } = req.body;

    // ---------------- VALIDATION ----------------

    if (
      !name ||
      !email ||
      !password ||
      !phone ||
      !bloodGroup ||
      !city ||
      !state
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // ---------------- CHECK EMAIL ----------------

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      // User exists but email is not verified
      if (!existingUser.isEmailVerified) {
        return res.status(400).json({
          success: false,
          message:
            "Email already registered but not verified. Please verify your email.",
          emailVerificationRequired: true,
          email: normalizedEmail,
        });
      }

      // User already verified
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    // ---------------- PASSWORD HASH ----------------

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    // ---------------- GENERATE OTP ----------------

    const otp = generateOTP();

    // Store HASH of OTP in database
    const otpHash = hashOTP(otp);

    // OTP valid for 10 minutes
    const otpExpires = new Date(
      Date.now() + 10 * 60 * 1000
    );

    // ---------------- CREATE USER ----------------

    createdUser = await User.create({
      name: name.trim(),

      email: normalizedEmail,

      password: hashedPassword,

      phone: phone.trim(),

      bloodGroup,

      city: city.trim(),

      state: state.trim(),

      age: age ? Number(age) : undefined,

      gender: gender || undefined,

      role: "USER",

      // Email verification
      isEmailVerified: false,

      emailVerificationOTP: otpHash,

      emailVerificationOTPExpires: otpExpires,
    });

    // ---------------- SEND EMAIL ----------------

    await transporter.sendMail({
      from: `"RaktMitra" <${process.env.EMAIL_USER}>`,

      to: normalizedEmail,

      subject: "RaktMitra - Verify Your Email",

      html: `
        <div
          style="
            font-family: Arial, sans-serif;
            padding: 20px;
            max-width: 600px;
            margin: auto;
          "
        >

          <h2 style="color: #dc3545;">
            Welcome to RaktMitra ❤️
          </h2>

          <p>
            Hello <strong>${name}</strong>,
          </p>

          <p>
            Thank you for registering with RaktMitra.
          </p>

          <p>
            Your email verification OTP is:
          </p>

          <h1
            style="
              color: #dc3545;
              letter-spacing: 8px;
              background: #f8f9fa;
              padding: 15px;
              width: fit-content;
            "
          >
            ${otp}
          </h1>

          <p>
            This OTP is valid for
            <strong>10 minutes</strong>.
          </p>

          <p>
            Please do not share this OTP with anyone.
          </p>

          <hr />

          <p style="color: #777;">
            RaktMitra - वो दोस्ती जो ज़िंदगी बचाए ❤️
          </p>

        </div>
      `,
    });

    // ---------------- RESPONSE ----------------

    return res.status(201).json({
      success: true,

      message:
        "Registration successful. Verification OTP sent to your email.",

      email: normalizedEmail,

      emailVerificationRequired: true,
    });

  } catch (error) {
    console.error("Registration Error:", error);

    // If email sending fails,
    // remove the unverified user

    if (createdUser) {
      try {
        await User.findByIdAndDelete(
          createdUser._id
        );
      } catch (deleteError) {
        console.error(
          "Error deleting unverified user:",
          deleteError
        );
      }
    }

    return res.status(500).json({
      success: false,

      message:
        "Registration failed. Please check email configuration and try again.",
    });
  }
});

// =====================================================
// VERIFY EMAIL OTP
// =====================================================

router.post("/verify-email", async (req, res) => {
  try {
    const { email, otp } = req.body;

    // ---------------- VALIDATION ----------------

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const normalizedEmail = email
      .trim()
      .toLowerCase();

    // ---------------- FIND USER ----------------

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // ---------------- ALREADY VERIFIED ----------------

    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified",
      });
    }

    // ---------------- CHECK OTP EXISTS ----------------

    if (
      !user.emailVerificationOTP ||
      !user.emailVerificationOTPExpires
    ) {
      return res.status(400).json({
        success: false,
        message: "No active OTP found. Please request a new OTP.",
      });
    }

    // ---------------- CHECK EXPIRY ----------------

    if (
      user.emailVerificationOTPExpires <
      new Date()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "OTP has expired. Please request a new OTP.",
      });
    }

    // ---------------- HASH ENTERED OTP ----------------

    const enteredOTPHash = hashOTP(
      otp.toString().trim()
    );

    // ---------------- COMPARE OTP ----------------

    if (
      enteredOTPHash !==
      user.emailVerificationOTP
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    // ---------------- VERIFY USER ----------------

    user.isEmailVerified = true;

    // Clear OTP after successful verification
    user.emailVerificationOTP = null;

    user.emailVerificationOTPExpires = null;

    await user.save();

    return res.json({
      success: true,

      message:
        "Email verified successfully. You can now login.",
    });

  } catch (error) {
    console.error(
      "Verify Email Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Email verification failed",
    });
  }
});

// =====================================================
// RESEND OTP
// =====================================================

router.post("/resend-otp", async (req, res) => {
  try {
    const { email } = req.body;

    // ---------------- VALIDATION ----------------

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const normalizedEmail = email
      .trim()
      .toLowerCase();

    // ---------------- FIND USER ----------------

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // ---------------- CHECK VERIFIED ----------------

    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified",
      });
    }

    // ---------------- GENERATE NEW OTP ----------------

    const otp = generateOTP();

    const otpHash = hashOTP(otp);

    const otpExpires = new Date(
      Date.now() + 10 * 60 * 1000
    );

    // ---------------- UPDATE DATABASE ----------------

    user.emailVerificationOTP = otpHash;

    user.emailVerificationOTPExpires =
      otpExpires;

    await user.save();

    // ---------------- SEND EMAIL ----------------

    await transporter.sendMail({
      from: `"RaktMitra" <${process.env.EMAIL_USER}>`,

      to: normalizedEmail,

      subject:
        "RaktMitra - New Verification OTP",

      html: `
        <div
          style="
            font-family: Arial, sans-serif;
            padding: 20px;
            max-width: 600px;
            margin: auto;
          "
        >

          <h2 style="color: #dc3545;">
            RaktMitra Email Verification
          </h2>

          <p>
            Your new verification OTP is:
          </p>

          <h1
            style="
              color: #dc3545;
              letter-spacing: 8px;
              background: #f8f9fa;
              padding: 15px;
              width: fit-content;
            "
          >
            ${otp}
          </h1>

          <p>
            This OTP is valid for
            <strong>10 minutes</strong>.
          </p>

          <p>
            Please do not share this OTP with anyone.
          </p>

        </div>
      `,
    });

    return res.json({
      success: true,
      message: "New OTP sent to your email",
    });

  } catch (error) {
    console.error(
      "Resend OTP Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to resend OTP",
    });
  }
});

// =====================================================
// LOGIN
// =====================================================

router.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;

    // ---------------- VALIDATION ----------------

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email
      .trim()
      .toLowerCase();

    // ---------------- FIND USER ----------------

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // ---------------- PASSWORD CHECK ----------------

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // =================================================
    // EMAIL VERIFICATION CHECK
    // =================================================

    // IMPORTANT:
    // Login par OTP nahi bhejna.
    // Sirf check karna hai ki registration ke time
    // email verify hua tha ya nahi.

    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,

        message:
          "Please verify your email before logging in.",

        emailVerificationRequired: true,

        email: normalizedEmail,
      });
    }

    // ---------------- JWT ----------------

    const token = jwt.sign(
      {
        id: user._id,
      },

      process.env.JWT_SECRET,

      {
        expiresIn: "7d",
      }
    );

    return res.json({
      success: true,

      message: "Login successful",

      token,

      user: sanitize(user),
    });

  } catch (error) {
    console.error(
      "Login Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// =====================================================
// CURRENT USER
// =====================================================

router.get(
  "/user/details",
  auth,
  async (req, res) => {
    try {
      const user = await User.findById(
        req.user._id
      ).select("-password");

      res.json(user);

    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  }
);

// =====================================================
// UPDATE USER
// =====================================================

router.put(
  "/update",
  auth,
  async (req, res) => {
    try {
      const allowedFields = [
        "name",
        "phone",
        "city",
        "state",
        "age",
        "gender",
        "isAvailable",
        "lastDonatedAt",
      ];

      const updates = {};

      allowedFields.forEach((field) => {
        if (
          req.body[field] !== undefined
        ) {
          updates[field] =
            req.body[field];
        }
      });

      const user =
        await User.findByIdAndUpdate(
          req.user._id,
          updates,
          {
            new: true,
            runValidators: true,
          }
        ).select("-password");

      res.json(user);

    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  }
);

module.exports = router;