const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const PORT = process.env.PORT || 5000;
const BOOKS_URL = `http://localhost:${PORT}/db/books`;

// Internal data endpoint: the public routes below fetch from it with Axios
public_users.get('/db/books', (req, res) => res.status(200).json(books));

// Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }
  if (!isValid(username)) {
    return res.status(409).json({ message: "User already exists" });
  }
  users.push({ username, password });
  return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// Task 10 - Get all books (async/await + Axios)
public_users.get('/', async (req, res) => {
  try {
    const response = await axios.get(BOOKS_URL);
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books" });
  }
});

// Get book by ISBN (Promises + Axios)
public_users.get('/isbn/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  axios.get(BOOKS_URL)
    .then((response) => {
      const book = response.data[isbn];
      if (!book) return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
      return res.status(200).send(JSON.stringify(book, null, 4));
    })
    .catch(() => res.status(500).json({ message: "Error retrieving book" }));
});

// Get books by author (Promises + Axios)
public_users.get('/author/:author', (req, res) => {
  const author = req.params.author.toLowerCase();
  axios.get(BOOKS_URL)
    .then((response) => {
      const result = Object.entries(response.data)
        .filter(([, b]) => b.author.toLowerCase() === author)
        .map(([isbn, b]) => ({ isbn, ...b }));
      if (result.length === 0) return res.status(404).json({ message: "No books found for this author" });
      return res.status(200).send(JSON.stringify({ booksbyauthor: result }, null, 4));
    })
    .catch(() => res.status(500).json({ message: "Error retrieving books" }));
});

// Get books by title (async/await + Axios)
public_users.get('/title/:title', async (req, res) => {
  const title = req.params.title.toLowerCase();
  try {
    const response = await axios.get(BOOKS_URL);
    const result = Object.entries(response.data)
      .filter(([, b]) => b.title.toLowerCase() === title)
      .map(([isbn, b]) => ({ isbn, ...b }));
    if (result.length === 0) return res.status(404).json({ message: "No books found with this title" });
    return res.status(200).send(JSON.stringify({ booksbytitle: result }, null, 4));
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books" });
  }
});

// Get book reviews
public_users.get('/review/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  if (!books[isbn]) return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
  return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
});

module.exports.general = public_users;
