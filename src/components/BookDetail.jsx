import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserProvider";

export function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const [book, setBook] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ title: "", author: "", quantity: 0, location: "" });
  const [error, setError] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const response = await fetch(`${API_URL}/api/book/${id}`, { credentials: "include" });
        if (!response.ok) throw new Error("Book not found");
        const data = await response.json();
        setBook(data);
        setFormData(data);
      } catch (err) {
        setError(err.message);
      }
    };
    fetchBook();
  }, [id, API_URL]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/api/book/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
        credentials: "include"
      });
      
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Update failed");

      setIsEditing(false);
      setBook(formData);
      alert("Book updated successfully!");
    } catch (err) {
      alert("Update error: " + err.message);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Confirm soft-delete?")) return;
    const response = await fetch(`${API_URL}/api/book/${id}`, {
      method: "DELETE",
      credentials: "include"
    });
    if (response.ok) {
      alert("Soft-deleted successfully!");
      navigate("/books");
    }
  };

  if (error) return <div style={{color: 'red', padding: '20px'}}>Error: {error}</div>;
  if (!book) return <div style={{padding: '20px', color: 'white'}}>Loading...</div>;

  return (
    <div style={{ padding: '20px', color: 'white' }}>
      {isEditing ? (
        <form onSubmit={handleUpdate}>
          <h2>Edit Book</h2>
          <label>Title: </label>
          <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required /><br/><br/>
          <label>Author: </label>
          <input value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} required /><br/><br/>
          <button type="submit">Save Changes</button>
          <button type="button" onClick={() => setIsEditing(false)} style={{ marginLeft: '10px' }}>Cancel</button>
        </form>
      ) : (
        <div>
          <h1>{book.title}</h1>
          <p><strong>Author:</strong> {book.author}</p>
          <p><strong>Quantity:</strong> {book.quantity}</p>
          {user.role === "ADMIN" && (
            <div style={{ marginTop: '20px' }}>
              <button onClick={() => setIsEditing(true)} style={{ marginRight: '10px' }}>Edit</button>
              <button onClick={handleDelete} style={{ backgroundColor: '#ff4d4d', color: 'white' }}>Delete</button>
            </div>
          )}
          <br/>
          <button onClick={() => navigate("/books")}>Back to List</button>
        </div>
      )}
    </div>
  );
}