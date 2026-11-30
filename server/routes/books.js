const express = require("express");
const mongoose = require("mongoose");
const Book = require("../models/Book");

const router = express.Router();

// Reject ids that are not valid MongoDB ids
function checkId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "Invalid book id" });
  }
  next();
}

// GET /api/books  -> all books, newest first
router.get("/", async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/books  -> add a book
router.post("/", async (req, res) => {
  try {
    const { title, author, year } = req.body;
    if (!title || !author) {
      return res.status(400).json({ error: "title and author are required" });
    }
    const book = await Book.create({ title, author, year });
    res.status(201).json(book);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// PUT /api/books/:id  -> update a book
router.put("/:id", checkId, async (req, res) => {
  try {
    const { title, author, year } = req.body;
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { title, author, year },
      { new: true, runValidators: true }
    );
    if (!book) return res.status(404).json({ error: "Book not found" });
    res.json(book);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/books/:id  -> delete a book
router.delete("/:id", checkId, async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ error: "Book not found" });
    res.json({ message: "Book deleted" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
