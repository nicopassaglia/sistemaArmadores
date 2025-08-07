import React, { useState, useEffect } from 'react';
import { 
  Table, Button, Modal, Form, Alert, Badge,
  Card, Row, Col, InputGroup
} from 'react-bootstrap';
import axios from 'axios';
import { FaPlus, FaEdit, FaTrash, FaSearch } from 'react-icons/fa';

const Armadores = () => {
  const [armadores, setArmadores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingArmador, setEditingArmador] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    direccion: ''
  });

  useEffect(() => {
    fetchArmadores();
  }, []);

  const fetchArmadores = async () => {
    try {
      const response = await axios.get('/armadores');
      setArmadores(response.data);
    } catch (error) {
      setError('Error al cargar armadores');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editingArmador) {
        await axios.put(`/armadores/${editingArmador.id}`, formData);
        setSuccess('Armador actualizado correctamente');
      } else {
        await axios.post('/armadores', formData);
        setSuccess('Armador creado correctamente');
      }
      
      setShowModal(false);
      setEditingArmador(null);
      resetForm();
      fetchArmadores();
    } catch (error) {
      setError(error.response?.data?.error || 'Error al guardar armador');
    }
  };

  const handleEdit = (armador) => {
    setEditingArmador(armador);
    setFormData({
      nombre: armador.nombre,
      telefono: armador.telefono || '',
      direccion: armador.direccion || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de que desea eliminar este armador?')) {
      try {
        await axios.delete(`/armadores/${id}`);
        setSuccess('Armador eliminado correctamente');
        fetchArmadores();
      } catch (error) {
        setError('Error al eliminar armador');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      telefono: '',
      direccion: ''
    });
  };

  const handleShowModal = () => {
    setEditingArmador(null);
    resetForm();
    setShowModal(true);
  };

  const filteredArmadores = armadores.filter(armador =>
    armador.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    armador.telefono?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    armador.direccion?.toLowerCase().includes(searchTerm.toLowerCase())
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
        <h1>Gestión de Armadores</h1>
        <p className="text-muted">Administrar armadores del sistema</p>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Card>
        <Card.Header>
          <Row className="align-items-center">
            <Col>
              <h5 className="mb-0">Lista de Armadores</h5>
            </Col>
            <Col xs="auto">
              <Button variant="primary" onClick={handleShowModal}>
                <FaPlus /> Nuevo Armador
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
              placeholder="Buscar armadores..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>

          <Table responsive striped>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Dirección</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredArmadores.map((armador) => (
                <tr key={armador.id}>
                  <td>{armador.id}</td>
                  <td>
                    <strong>{armador.nombre}</strong>
                    <Badge bg="success" className="ms-2">Activo</Badge>
                  </td>
                  <td>{armador.telefono || '-'}</td>
                  <td>{armador.direccion || '-'}</td>
                  <td>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="me-2"
                      onClick={() => handleEdit(armador)}
                    >
                      <FaEdit />
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleDelete(armador.id)}
                    >
                      <FaTrash />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Modal para crear/editar armador */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingArmador ? 'Editar Armador' : 'Nuevo Armador'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nombre *</Form.Label>
              <Form.Control
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                required
                placeholder="Nombre del armador"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Teléfono</Form.Label>
              <Form.Control
                type="tel"
                name="telefono"
                value={formData.telefono}
                onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                placeholder="Número de teléfono"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Dirección</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="direccion"
                value={formData.direccion}
                onChange={(e) => setFormData({...formData, direccion: e.target.value})}
                placeholder="Dirección del armador"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit">
              {editingArmador ? 'Actualizar' : 'Crear'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Armadores; 