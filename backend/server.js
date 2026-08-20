const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

const Book = require("./models/Book");
const Member = require("./models/Member");
const Borrowing = require("./models/Borrowing");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ===============================
// Middleware
// ===============================

app.use(cors());
app.use(express.json());

function requestLogger(req, res, next) {
  const timestamp = new Date().toISOString();

  console.log(
    `[${req.method}] ${req.path} [${timestamp}]`
  );

  next();
}

app.use(requestLogger);

// ===============================
// Health Check
// ===============================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Library API is running"
  });
});

// ==================================================
// GET ALL BOOKS
// Required Task 3 endpoint
// ==================================================

app.get("/api/v1/books", async (req, res, next) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: books.length,
      data: books
    });
  } catch (error) {
    next(error);
  }
});

// ==================================================
// GET ALL BORROWINGS
// Required Task 3 endpoint
// ==================================================

app.get("/api/v1/borrowings", async (req, res, next) => {
  try {
    const borrowings = await Borrowing.find()
      .populate("memberId")
      .populate("bookId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: borrowings.length,
      data: borrowings
    });
  } catch (error) {
    next(error);
  }
});

// ==================================================
// POST BORROWING
// Required Task 3 endpoint
// ==================================================

app.post("/api/v1/borrowings", async (req, res, next) => {
  try {
    const {
      memberName,
      email,
      phone,
      department,
      bookId,
      borrowDate,
      returnDate
    } = req.body;

    // Validate input
    if (
      !memberName ||
      !email ||
      !department ||
      !bookId ||
      !borrowDate ||
      !returnDate
    ) {
      return res.status(400).json({
        success: false,
        message:
          "memberName, email, department, bookId, borrowDate and returnDate are required"
      });
    }

    // Find book
    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found"
      });
    }

    // Check availability
    if (!book.available) {
      return res.status(400).json({
        success: false,
        message: "Book is currently not available"
      });
    }

    // Find existing member or create member
    let member = await Member.findOne({ email });

    if (!member) {
      member = await Member.create({
        name: memberName,
        email,
        phone,
        department
      });
    }

    // Create borrowing
    const borrowing = await Borrowing.create({
      memberId: member._id,
      bookId: book._id,
      borrowDate,
      returnDate,
      status: "borrowed"
    });

    // Update book availability
    book.available = false;
    await book.save();

    // Populate references
    await borrowing.populate("memberId");
    await borrowing.populate("bookId");

    res.status(201).json({
      success: true,
      message: "Book borrowed successfully",
      data: borrowing
    });
  } catch (error) {
    next(error);
  }
});

// ==================================================
// CREATE BOOK
// ==================================================

app.post("/api/v1/mongodb/books", async (req, res, next) => {
  try {
    const book = await Book.create(req.body);

    res.status(201).json({
      success: true,
      message: "Book created successfully",
      data: book
    });
  } catch (error) {
    next(error);
  }
});

// ==================================================
// CREATE MEMBER
// ==================================================

app.post("/api/v1/mongodb/members", async (req, res, next) => {
  try {
    const member = await Member.create(req.body);

    res.status(201).json({
      success: true,
      message: "Member created successfully",
      data: member
    });
  } catch (error) {
    next(error);
  }
});

// ==================================================
// CREATE BORROWING DIRECTLY
// Useful for Task 5 testing
// ==================================================

app.post(
  "/api/v1/mongodb/borrowings",
  async (req, res, next) => {
    try {
      const borrowing = await Borrowing.create(req.body);

      res.status(201).json({
        success: true,
        message:
          "Borrowing record created successfully",
        data: borrowing
      });
    } catch (error) {
      next(error);
    }
  }
);

// ==================================================
// GLOBAL ERROR HANDLER
// Must be last middleware
// ==================================================

app.use((err, req, res, next) => {
  console.error("Error:", err.message);

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map(
      (item) => item.message
    );

    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors
    });
  }

  // Duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(
      err.keyPattern || {}
    )[0];

    return res.status(400).json({
      success: false,
      message: `Duplicate value for ${field}`
    });
  }

  // Invalid ObjectId
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid ID format"
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

// ==================================================
// MONGODB CONNECTION
// ==================================================

async function startServer() {
  try {
    if (!process.env.MONGO_URI) {
      console.error("MONGO_URI is not configured.");
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully");

    app.listen(PORT, () => {
      console.log(
        `Server running at http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error(
      "MongoDB connection failed:",
      error.message
    );

    process.exit(1);
  }
}

startServer();