import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserProvider";

export function BorrowHistory() {
  const [requests, setRequests] = useState([]);
  const { user } = useUser();
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

  const fetchRequests = async () => {
    try {
      // CRITICAL: Must use ?type=borrow to tell the backend which collection to fetch
      const res = await fetch(`${API_URL}/api/book?type=borrow`, { credentials: "include" });
      const data = await res.json();
      if (Array.isArray(data)) {
        // Admins see all requests; Users see only theirs
        const viewable = user.role === "ADMIN" 
          ? data 
          : data.filter(r => r.userId === (user.username || user.name));
        setRequests(viewable);
      }
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchRequests(); }, [user]);

  const updateStatus = async (requestId, newStatus) => {
    await fetch(`${API_URL}/api/book`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId, status: newStatus }),
      credentials: "include"
    });
    fetchRequests();
  };

  return (
    <div style={{ padding: '20px', color: 'white', backgroundColor: '#1a1a1a', minHeight: '100vh' }}>
      <h1>{user.role === "ADMIN" ? "Borrowing Management" : "My Borrowing History"}</h1>
      <button onClick={() => navigate("/books")}>Back to Library</button>
      
      <table border="1" style={{ width: '100%', marginTop: '20px', textAlign: 'center', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ backgroundColor: '#333' }}>
            {user.role === "ADMIN" && <th>Requester</th>}
            <th>Book Title</th><th>Target Date</th><th>Status</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {requests.length > 0 ? requests.map((req) => (
            <tr key={req._id}>
              {user.role === "ADMIN" && <td>{req.userId}</td>}
              <td>{req.bookTitle}</td>
              <td>{req.targetDate}</td>
              <td style={{ fontWeight: 'bold' }}>{req.status}</td>
              <td>
                {req.status === "INIT" && (
                  user.role === "ADMIN" ? (
                    <div style={{ display: 'flex', gap: '5px', justifyContent: 'center' }}>
                      <button onClick={() => updateStatus(req._id, "ACCEPTED")} style={{ backgroundColor: '#4ade80' }}>Accept</button>
                      <button onClick={() => updateStatus(req._id, "CANCEL-ADMIN")} style={{ backgroundColor: '#f87171' }}>Cancel</button>
                    </div>
                  ) : (
                    <button onClick={() => updateStatus(req._id, "CANCEL-USER")} style={{ backgroundColor: '#f87171' }}>Cancel</button>
                  )
                )}
              </td>
            </tr>
          )) : (
            <tr><td colSpan="5" style={{padding: '20px'}}>No borrowing history found.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}