import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Login from './components/Login';
import Register from './components/Register';
import Dictionary from './components/Dictionary';
import AddNeologism from './components/AddNeologism';
import ViewNeologism from './components/ViewNeologism';
import './App.css';

function App() {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const user = localStorage.getItem('currentUser');
    if (user) {
      setCurrentUser(JSON.parse(user));
    }
  }, []);

  const handleLogin = (user) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
  };

  return (
    <Router>
      <div className="app">
        <Header currentUser={currentUser} onLogout={handleLogout} />
        <Routes>
          <Route 
            path="/login" 
            element={currentUser ? <Navigate to="/" /> : <Login onLogin={handleLogin} />} 
          />
          <Route 
            path="/register" 
            element={currentUser ? <Navigate to="/" /> : <Register onLogin={handleLogin} />} 
          />
          <Route 
            path="/" 
            element={currentUser ? <Dictionary currentUser={currentUser} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/add" 
            element={currentUser ? <AddNeologism currentUser={currentUser} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/view/:id" 
            element={currentUser ? <ViewNeologism currentUser={currentUser} /> : <Navigate to="/login" />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
