import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserProvider";

export function BookBorrow() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const [book, setBook] = useState(null);
  const [targetDate, setTargetDate] = useState("");
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

  useEffect(() => {
    fetch(`${API_URL}/api/book/${id}`, { credentials: "include" })
      .then((res) => res.json()).then((data) => setBook(data));
  }, [id, API_URL]);

  const handleBorrow = async (e) => {
    e.preventDefault();
    // FIX: Added ?type=borrow to the URL to prevent database corruption
    const response = await fetch(`${API_URL}/api/book?type=borrow`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookId: id,
        bookTitle: book.title,
        userId: user.username || user.name,
        targetDate: targetDate
      }),
      credentials: "include"
    });

    if (response.ok) {
      alert("Borrowing request submitted (Status: INIT)");
      navigate("/books");
    }
  };

  if (!book) return <div style={{color: 'white', padding: '20px'}}>Loading...</div>;

  return (
    <div style={{ padding: '20px', color: 'white', textAlign: 'center' }}>
      <h2>Borrowing: {book.title}</h2>
      <form onSubmit={handleBorrow}>
        <p>Target Date (Pick-up):</p>
        <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} required /><br/><br/>
        <button type="submit">Confirm Request</button>
        <button type="button" onClick={() => navigate("/books")}>Cancel</button>
      </form>
    </div>
  );
}