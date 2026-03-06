import { useEffect, useState } from "react";
import { useUser } from "../contexts/UserProvider";
import { Link, useNavigate } from "react-router-dom";

export function Books() {
  const [books, setBooks] = useState([]);
  const [searchTitle, setSearchTitle] = useState(""); // Requirement 4: Title search
  const [searchAuthor, setSearchAuthor] = useState(""); // Requirement 4: Author search
  const { user } = useUser();
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

  const fetchBooks = () => {
    // Fetching from the consolidated route
    fetch(`${API_URL}/api/book`, { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setBooks(data);
      })
      .catch((err) => console.error("Fetch error:", err));
  };

  useEffect(() => {
    fetchBooks();
  }, [API_URL]);

  // FIX: Added optional chaining (?.) and fallback empty strings to prevent the toLowerCase crash
  const filteredBooks = books.filter((book) => {
    const titleMatch = (book.title?.toLowerCase() || "").includes(searchTitle.toLowerCase());
    const authorMatch = (book.author?.toLowerCase() || "").includes(searchAuthor.toLowerCase());
    return titleMatch && authorMatch;
  });

  return (
    <div style={{ padding: '20px', color: 'white', backgroundColor: '#1a1a1a', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Library Book List</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          {/* USER-ONLY: History button */}
          {user?.role === "USER" && (
            <Link to="/my-requests">
              <button style={{ backgroundColor: '#60a5fa', color: 'white' }}>My Requests</button>
            </Link>
          )}
          <Link to="/logout">
            <button style={{ backgroundColor: '#ff4d4d', color: 'white' }}>Logout</button>
          </Link>
        </div>
      </div>

      <p style={{ textAlign: 'center' }}>
        Logged in as: <strong>{user?.username || user?.name}</strong> ({user?.role})
      </p>

      {/* SEARCH UI: Requirement 4 */}
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
        <input 
          placeholder="Search by Title..." 
          value={searchTitle} 
          onChange={(e) => setSearchTitle(e.target.value)} 
          style={{ padding: '10px', borderRadius: '5px' }}
        />
        <input 
          placeholder="Search by Author..." 
          value={searchAuthor} 
          onChange={(e) => setSearchAuthor(e.target.value)} 
          style={{ padding: '10px', borderRadius: '5px' }}
        />
      </div>
      
      <div style={{ textAlign: 'center', marginBottom: '20px', display: 'flex', justifyContent: 'center', gap: '15px' }}>
        {user?.role === "ADMIN" && (
          <>
            <Link to="/books/new"><button>+ Add New Book</button></Link>
            {/* ADMIN-ONLY: Manage requests */}
            <Link to="/borrow-requests">
              <button style={{ backgroundColor: '#60a5fa', color: 'white' }}>Manage Borrow Requests</button>
            </Link>
          </>
        )}
      </div>

      <table border="1" style={{ width: '90%', margin: '0 auto', borderCollapse: 'collapse', textAlign: 'center' }}>
        <thead>
          <tr style={{ backgroundColor: '#333' }}>
            <th>Title</th><th>Author</th><th>Quantity</th><th>Status</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredBooks.map((book) => (
            <tr key={book._id}>
              <td>{book.title}</td>
              <td>{book.author}</td>
              <td>{book.quantity}</td>
              <td style={{ color: book.status === "DELETED" ? "#f87171" : "#4ade80" }}>
                {book.status || "AVAILABLE"}
              </td>
              <td>
                {user?.role === "ADMIN" ? (
                  <Link to={`/books/${book._id}`} style={{ color: '#60a5fa' }}>Edit / Delete</Link>
                ) : (
                  <button 
                    onClick={() => navigate(`/borrow/${book._id}`)} 
                    disabled={book.status === "DELETED" || book.quantity === 0}
                  >
                    Borrow
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}