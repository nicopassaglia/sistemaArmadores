import React, { useState, useEffect } from 'react';
import { 
  Table, Button, Modal, Form, Alert, Badge,
  Card, Row, Col, InputGroup
} from 'react-bootstrap';
import axios from 'axios';
import { FaPlus, FaEdit, FaTrash, FaSearch } from 'react-icons/fa';

const Apliques = () => {
  const [apliques, setApliques] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAplique, setEditingAplique] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    codigo: '',
    descripcion: '',
    valor_armado: ''
  });

  useEffect(() => {
    fetchApliques();
  }, []);

  const fetchApliques = async () => {
    try {
      const response = await axios.get('/apliques');
      setApliques(response.data);
    } catch (error) {
      setError('Error al cargar apliques');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editingAplique) {
        await axios.put(`/apliques/${editingAplique.id}`, formData);
        setSuccess('Aplique actualizado correctamente');
      } else {
        await axios.post('/apliques', formData);
        setSuccess('Aplique creado correctamente');
      }
      
      setShowModal(false);
      setEditingAplique(null);
      resetForm();
      fetchApliques();
    } catch (error) {
      setError(error.response?.data?.error || 'Error al guardar aplique');
    }
  };

  const handleEdit = (aplique) => {
    setEditingAplique(aplique);
    setFormData({
      codigo: aplique.codigo,
      descripcion: aplique.descripcion || '',
      valor_armado: aplique.valor_armado || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de que desea eliminar este aplique?')) {
      try {
        await axios.delete(`/apliques/${id}`);
        setSuccess('Aplique eliminado correctamente');
        fetchApliques();
      } catch (error) {
        setError('Error al eliminar aplique');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      codigo: '',
      descripcion: '',
      valor_armado: ''
    });
  };

  const handleShowModal = () => {
    setEditingAplique(null);
    resetForm();
    setShowModal(true);
  };

  const filteredApliques = apliques.filter(aplique =>
    aplique.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    aplique.descripcion?.toLowerCase().includes(searchTerm.toLowerCase())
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
        <h1>Gestión de Apliques</h1>
        <p className="text-muted">Administrar apliques del sistema</p>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Card>
        <Card.Header>
          <Row className="align-items-center">
            <Col>
              <h5 className="mb-0">Lista de Apliques</h5>
            </Col>
            <Col xs="auto">
              <Button variant="primary" onClick={handleShowModal}>
                <FaPlus /> Nuevo Aplique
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
              placeholder="Buscar apliques..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>

          <Table responsive striped>
            <thead>
              <tr>
                <th>ID</th>
                <th>Código</th>
                <th>Descripción</th>
                <th>Valor Armado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredApliques.map((aplique) => (
                <tr key={aplique.id}>
                  <td>{aplique.id}</td>
                  <td>
                    <strong>{aplique.codigo}</strong>
                    <Badge bg="success" className="ms-2">Activo</Badge>
                  </td>
                  <td>{aplique.descripcion || '-'}</td>
                  <td>
                    <Badge bg="info">
                      ${aplique.valor_armado}
                    </Badge>
                  </td>
                  <td>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="me-2"
                      onClick={() => handleEdit(aplique)}
                    >
                      <FaEdit />
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleDelete(aplique.id)}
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

      {/* Modal para crear/editar aplique */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingAplique ? 'Editar Aplique' : 'Nuevo Aplique'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Código *</Form.Label>
              <Form.Control
                type="text"
                name="codigo"
                value={formData.codigo}
                onChange={(e) => setFormData({...formData, codigo: e.target.value})}
                required
                placeholder="Código del aplique (ej: 100 2205)"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                type="text"
                name="descripcion"
                value={formData.descripcion}
                onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                placeholder="Descripción del aplique"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Valor de Armado</Form.Label>
              <InputGroup>
                <InputGroup.Text>$</InputGroup.Text>
                <Form.Control
                  type="number"
                  step="0.01"
                  name="valor_armado"
                  value={formData.valor_armado}
                  onChange={(e) => setFormData({...formData, valor_armado: e.target.value})}
                  placeholder="0.00"
                />
              </InputGroup>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit">
              {editingAplique ? 'Actualizar' : 'Crear'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Apliques; 