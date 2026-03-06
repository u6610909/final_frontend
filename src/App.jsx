import { Route, Routes, Navigate } from 'react-router-dom';
import './App.css';
import { RequireAuth } from "./middleware/RequireAuth";
import Login from './components/Login';
import Logout from './components/Logout';

import { Books } from './components/Books'; 
import { BookDetail } from './components/BookDetail';
import { BookCreate } from './components/BookCreate';

// The ONLY two new components allowed
import { BookBorrow } from './components/BookBorrow';
import { BorrowHistory } from './components/BorrowHistory';

function App() {
  return (
    <Routes>
      <Route path='/login' element={<Login />} />
      <Route path='/' element={<Navigate to="/books" replace />} />

      {/* Protected Routes */}
      <Route path='/books' element={<RequireAuth><Books /></RequireAuth>} />
      <Route path='/books/new' element={<RequireAuth><BookCreate /></RequireAuth>} />
      <Route path='/books/:id' element={<RequireAuth><BookDetail /></RequireAuth>} />
      
      {/* Route 1: Submission Page */}
      <Route path='/borrow/:id' element={<RequireAuth><BookBorrow /></RequireAuth>} />
      
      {/* Route 2: Consolidated History Page (Admin & User) */}
      <Route path='/borrow-requests' element={<RequireAuth><BorrowHistory /></RequireAuth>} />
      <Route path='/my-requests' element={<RequireAuth><BorrowHistory /></RequireAuth>} />

      <Route path='/logout' element={<RequireAuth><Logout /></RequireAuth>} />
    </Routes>
  );
}

export default App;