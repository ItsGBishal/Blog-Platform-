import { useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { clearAuth, getCurrentUser, getToken } from './api';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import PostDetail from './pages/PostDetail.jsx';
import CreatePost from './pages/CreatePost.jsx';
import EditPost from './pages/EditPost.jsx';

const ProtectedRoute = ({ children }) => {
  if (!getToken()) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const navigate = useNavigate();

  const handleAuth = (user) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    clearAuth();
    setCurrentUser(null);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className="text-2xl font-bold text-indigo-600">
            InkSpace
          </Link>
          <div className="flex flex-wrap items-center gap-3 text-sm font-medium">
            <Link className="rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100" to="/">
              Home
            </Link>
            {currentUser ? (
              <>
                <Link
                  className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
                  to="/create"
                >
                  New Post
                </Link>
                <span className="text-slate-500">Hi, {currentUser.username}</span>
                <button
                  className="rounded-md border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-100"
                  type="button"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link className="rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100" to="/login">
                  Login
                </Link>
                <Link
                  className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
                  to="/register"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login onAuth={handleAuth} />} />
          <Route path="/register" element={<Register onAuth={handleAuth} />} />
          <Route path="/posts/:id" element={<PostDetail currentUser={currentUser} />} />
          <Route
            path="/create"
            element={
              <ProtectedRoute>
                <CreatePost />
              </ProtectedRoute>
            }
          />
          <Route
            path="/edit/:id"
            element={
              <ProtectedRoute>
                <EditPost currentUser={currentUser} />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
