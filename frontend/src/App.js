import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';

// Components
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Armadores from './components/Armadores';
import Tareas from './components/Tareas';
import Apliques from './components/Apliques';
import Fallas from './components/Fallas';
import Usuarios from './components/Usuarios';
import Layout from './components/Layout';

// Context
import { AuthContext } from './context/AuthContext';

// Configure axios
axios.defaults.baseURL = 'http://localhost:5001/api';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Verificar si el token es válido
      axios.get('/auth/verify')
        .then(response => {
          setUser(response.data.user);
        })
        .catch(() => {
          localStorage.removeItem('token');
          delete axios.defaults.headers.common['Authorization'];
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <Router>
        <Routes>
          <Route 
            path="/login" 
            element={user ? <Navigate to="/" /> : <Login />} 
          />
          <Route 
            path="/" 
            element={user ? <Layout><Dashboard /></Layout> : <Navigate to="/login" />} 
          />
          <Route 
            path="/armadores" 
            element={user ? <Layout><Armadores /></Layout> : <Navigate to="/login" />} 
          />
          <Route 
            path="/tareas" 
            element={user ? <Layout><Tareas /></Layout> : <Navigate to="/login" />} 
          />
          <Route 
            path="/apliques" 
            element={user ? <Layout><Apliques /></Layout> : <Navigate to="/login" />} 
          />
          <Route 
            path="/fallas" 
            element={user ? <Layout><Fallas /></Layout> : <Navigate to="/login" />} 
          />
          <Route 
            path="/usuarios" 
            element={user ? <Layout><Usuarios /></Layout> : <Navigate to="/login" />} 
          />
        </Routes>
      </Router>
    </AuthContext.Provider>
  );
}

export default App; 