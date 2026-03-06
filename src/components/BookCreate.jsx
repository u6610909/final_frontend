import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function BookCreate() {
  const [formData, setFormData] = useState({ title: "", author: "", quantity: 1, location: "General" });
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

  const handleSubmit = async (e) => {
    e.preventDefault();
    const response = await fetch(`${API_URL}/api/book`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
      credentials: "include"
    });

    if (response.ok) {
      alert("Book Created!");
      navigate("/books");
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Add New Book</h2>
      <form onSubmit={handleSubmit}>
        <input placeholder="Title" onChange={e => setFormData({...formData, title: e.target.value})} required /><br/><br/>
        <input placeholder="Author" onChange={e => setFormData({...formData, author: e.target.value})} required /><br/><br/>
        <input type="number" placeholder="Quantity" onChange={e => setFormData({...formData, quantity: e.target.value})} required /><br/><br/>
        <button type="submit">Create Book</button>
      </form>
    </div>
  );
}