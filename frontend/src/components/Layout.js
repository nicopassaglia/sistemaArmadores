import React, { useContext } from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FaUsers, FaTasks, FaLightbulb, FaExclamationTriangle, FaSignOutAlt, FaUserCog } from 'react-icons/fa';

const Layout = ({ children }) => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const handleLogout = () => {
    logout();
  };

  const navItems = [
    { path: '/', label: 'Dashboard', icon: <FaUsers /> },
    { path: '/armadores', label: 'Armadores', icon: <FaUsers /> },
    { path: '/tareas', label: 'Tareas', icon: <FaTasks /> },
    { path: '/apliques', label: 'Apliques', icon: <FaLightbulb /> },
    { path: '/fallas', label: 'Fallas', icon: <FaExclamationTriangle /> }
  ];

  // Agregar opción de Usuarios solo para admin
  if (user?.username === 'admin') {
    navItems.push({ path: '/usuarios', label: 'Usuarios', icon: <FaUserCog /> });
  }

  return (
    <div className="d-flex">
      {/* Sidebar */}
      <div className="sidebar" style={{ width: '250px' }}>
        <div className="p-3">
          <h4 className="text-white mb-4">Sistema de Armadores</h4>
          <Nav className="flex-column">
            {navItems.map((item) => (
              <Nav.Link
                key={item.path}
                as={Link}
                to={item.path}
                className={location.pathname === item.path ? 'active' : ''}
              >
                {item.icon} {item.label}
              </Nav.Link>
            ))}
          </Nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1">
        {/* Top Navbar */}
        <Navbar bg="light" expand="lg" className="border-bottom">
          <Container fluid>
            <Navbar.Brand>Sistema de Armadores</Navbar.Brand>
            <Nav className="ms-auto">
              <Nav.Item className="me-3">
                <span className="text-muted">Usuario: {user?.username}</span>
              </Nav.Item>
              <Button variant="outline-danger" size="sm" onClick={handleLogout}>
                <FaSignOutAlt /> Cerrar Sesión
              </Button>
            </Nav>
          </Container>
        </Navbar>

        {/* Page Content */}
        <div className="main-content">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Layout; 