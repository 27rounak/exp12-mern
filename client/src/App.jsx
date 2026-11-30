import { useState, useEffect } from "react";
import "./App.css";

const API = "/api/books";
const emptyForm = { title: "", author: "", year: "" };

export default function App() {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  // Load all books when the page opens
  useEffect(() => {
    loadBooks();
  }, []);

  async function loadBooks() {
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error("Could not load books");
      setBooks(await res.json());
    } catch (err) {
      setError(err.message);
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // ADD or UPDATE a book
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const payload = {
      title: form.title,
      author: form.author,
      year: form.year ? Number(form.year) : undefined,
    };
    try {
      const res = await fetch(editingId ? `${API}/${editingId}` : API, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setForm(emptyForm);
      setEditingId(null);
      loadBooks();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(book) {
    setEditingId(book._id);
    setForm({ title: book.title, author: book.author, year: book.year || "" });
  }

  // DELETE a book
  async function deleteBook(id) {
    try {
      const res = await fetch(`${API}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Could not delete the book");
      loadBooks();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="app">
      <h1>MERN Book Manager</h1>

      <form onSubmit={handleSubmit} className="book-form">
        <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
        <input name="author" placeholder="Author" value={form.author} onChange={handleChange} required />
        <input name="year" type="number" placeholder="Year" value={form.year} onChange={handleChange} />
        <button type="submit" className="primary">
          {editingId ? "Update Book" : "Add Book"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      <ul className="book-list">
        {books.map((book) => (
          <li key={book._id}>
            <div>
              <strong>{book.title}</strong>
              <span>
                {book.author}
                {book.year ? `, ${book.year}` : ""}
              </span>
            </div>
            <div className="buttons">
              <button onClick={() => startEdit(book)}>Edit</button>
              <button className="danger" onClick={() => deleteBook(book._id)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
      {books.length === 0 && !error && <p className="empty">No books yet. Add one above.</p>}
    </main>
  );
}
