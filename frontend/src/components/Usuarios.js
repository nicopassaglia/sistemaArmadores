import React, { useState, useEffect } from 'react';
import { 
  Table, Button, Modal, Form, Alert, Badge,
  Card, Row, Col, InputGroup
} from 'react-bootstrap';
import axios from 'axios';
import { FaPlus, FaTrash, FaSearch, FaUser } from 'react-icons/fa';

const Usuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const fetchUsuarios = async () => {
    try {
      const response = await axios.get('/auth/usuarios');
      setUsuarios(response.data);
    } catch (error) {
      setError('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    try {
      await axios.post('/auth/usuarios', {
        username: formData.username,
        password: formData.password
      });
      setSuccess('Usuario creado correctamente');
      setShowModal(false);
      resetForm();
      fetchUsuarios();
    } catch (error) {
      setError(error.response?.data?.error || 'Error al crear usuario');
    }
  };

  const handleDelete = async (userId, username) => {
    if (!window.confirm(`¿Está seguro que desea eliminar el usuario "${username}"?`)) {
      return;
    }

    try {
      await axios.delete(`/auth/usuarios/${userId}`);
      setSuccess('Usuario eliminado correctamente');
      fetchUsuarios();
    } catch (error) {
      setError(error.response?.data?.error || 'Error al eliminar usuario');
    }
  };

  const resetForm = () => {
    setFormData({
      username: '',
      password: '',
      confirmPassword: ''
    });
  };

  const handleShowModal = () => {
    resetForm();
    setShowModal(true);
  };

  const filteredUsuarios = usuarios.filter(usuario =>
    usuario.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="d-flex justify-content-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>Gestión de Usuarios</h1>
        <p className="text-muted">Administrar usuarios del sistema</p>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Card>
        <Card.Header>
          <Row className="align-items-center">
            <Col>
              <h5 className="mb-0">Lista de Usuarios</h5>
            </Col>
            <Col xs="auto">
              <Button variant="primary" onClick={handleShowModal}>
                <FaPlus /> Nuevo Usuario
              </Button>
            </Col>
          </Row>
        </Card.Header>
        <Card.Body>
          <InputGroup className="mb-3">
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Buscar usuarios..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>

          <Table responsive striped>
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>Fecha Creación</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsuarios.map((usuario) => (
                <tr key={usuario.id}>
                  <td>{usuario.id}</td>
                  <td>
                    <div className="d-flex align-items-center">
                      <FaUser className="me-2 text-primary" />
                      <strong>{usuario.username}</strong>
                      {usuario.username === 'admin' && (
                        <Badge bg="danger" className="ms-2">Admin</Badge>
                      )}
                    </div>
                  </td>
                  <td>
                    {new Date(usuario.created_at).toLocaleDateString()}
                    <br />
                    <small className="text-muted">
                      {new Date(usuario.created_at).toLocaleTimeString()}
                    </small>
                  </td>
                  <td>
                    {usuario.username !== 'admin' && (
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDelete(usuario.id, usuario.username)}
                      >
                        <FaTrash />
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Modal para crear usuario */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Nuevo Usuario</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nombre de Usuario *</Form.Label>
              <Form.Control
                type="text"
                name="username"
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
                placeholder="Ingrese nombre de usuario"
                minLength="3"
                required
              />
              <Form.Text className="text-muted">
                Mínimo 3 caracteres
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Contraseña *</Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="Ingrese contraseña"
                minLength="6"
                required
              />
              <Form.Text className="text-muted">
                Mínimo 6 caracteres
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Confirmar Contraseña *</Form.Label>
              <Form.Control
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                placeholder="Confirme la contraseña"
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit">
              Crear Usuario
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Usuarios; 