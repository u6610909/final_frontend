import { useContext, useState } from "react";
import { UserContext } from "./UserContext";

export function UserProvider ({children}) {

  // Added 'role' to track if they are ADMIN or USER
  const initialUser = {
    isLoggedIn: false,
    name: '',
    email: '',
    role: '' 
  };

  // Ensure it defaults to your backend port if the env variable isn't set yet
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

  // Check localStorage on initial load so the user stays logged in after refreshing
  const [user, setUser] = useState(() => {
    const savedSession = localStorage.getItem("session");
    return savedSession ? JSON.parse(savedSession) : initialUser;
  });

  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/api/user/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password }),
        credentials: "include" // This is required to make the browser save the JWT cookie!
      });

      if (response.ok) {
        const data = await response.json();
        
        // Map the backend response to our frontend state
        const loggedInUser = {
          isLoggedIn: true,
          name: data.user.username,
          email: data.user.email,
          role: data.user.role // This is what we need for the UI points!
        };

        setUser(loggedInUser);
        localStorage.setItem("session", JSON.stringify(loggedInUser));
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error("Login Error:", error);
      return false;
    }
  }

  const logout = async () => {
    try {
      await fetch(`${API_URL}/api/user/logout`, {
        method: "POST",
        credentials: "include"
      });
    } catch (error) {
      console.error("Logout Error:", error);
    }
    
    // Reset state and clear storage
    setUser(initialUser);
    localStorage.removeItem("session");
  }

  return (
    <UserContext.Provider value={{user, login, logout}}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser () {
  return useContext(UserContext);
}