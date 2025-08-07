import React, { useState, useEffect } from 'react';
import { 
  Table, Button, Modal, Form, Alert, Badge,
  Card, Row, Col, InputGroup
} from 'react-bootstrap';
import axios from 'axios';
import { FaPlus, FaSearch, FaExclamationTriangle } from 'react-icons/fa';

const Fallas = () => {
  const [fallas, setFallas] = useState([]);
  const [tareas, setTareas] = useState([]);
  const [apliquesTarea, setApliquesTarea] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    tarea_id: '',
    aplique_id: '',
    tipo: '',
    descripcion: '',
    cantidad_afectada: 1
  });

  const tiposFallas = [
    { value: 'armado', label: 'Falla de Armado', color: 'warning' },
    { value: 'fabrica', label: 'Falla de Fábrica', color: 'danger' }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [fallasRes, tareasRes] = await Promise.all([
        axios.get('/fallas'),
        axios.get('/tareas')
      ]);
      
      setFallas(fallasRes.data);
      setTareas(tareasRes.data);
    } catch (error) {
      setError('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleTareaChange = async (tareaId) => {
    if (!tareaId) {
      setApliquesTarea([]);
      setFormData({...formData, tarea_id: '', aplique_id: '', cantidad_afectada: 1});
      return;
    }

    try {
      const response = await axios.get(`/tareas/${tareaId}`);
      setApliquesTarea(response.data.items || []);
      setFormData({...formData, tarea_id: tareaId, aplique_id: '', cantidad_afectada: 1});
    } catch (error) {
      setError('Error al cargar apliques de la tarea');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await axios.post('/fallas', formData);
      setSuccess('Falla registrada correctamente');
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      setError(error.response?.data?.error || 'Error al registrar falla');
    }
  };

  const resetForm = () => {
    setFormData({
      tarea_id: '',
      aplique_id: '',
      tipo: '',
      descripcion: '',
      cantidad_afectada: 1
    });
    setApliquesTarea([]);
  };

  const handleShowModal = () => {
    resetForm();
    setShowModal(true);
  };

  const getTipoFallaInfo = (tipo) => {
    return tiposFallas.find(t => t.value === tipo) || { label: tipo, color: 'secondary' };
  };

  const filteredFallas = fallas.filter(falla =>
    falla.armador_nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    falla.descripcion?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    falla.tarea_id?.toString().includes(searchTerm)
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
        <h1>Gestión de Fallas</h1>
        <p className="text-muted">Registrar y administrar fallas de armado y fábrica</p>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Card>
        <Card.Header>
          <Row className="align-items-center">
            <Col>
              <h5 className="mb-0">Lista de Fallas</h5>
            </Col>
            <Col xs="auto">
              <Button variant="primary" onClick={handleShowModal}>
                <FaPlus /> Registrar Falla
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
              placeholder="Buscar fallas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>

          <Table responsive striped>
            <thead>
              <tr>
                <th>ID</th>
                <th>Tarea</th>
                <th>Armador</th>
                <th>Aplique</th>
                <th>Cantidad</th>
                <th>Tipo</th>
                <th>Descripción</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {filteredFallas.map((falla) => {
                const tipoInfo = getTipoFallaInfo(falla.tipo);
                return (
                  <tr key={falla.id}>
                    <td>{falla.id}</td>
                    <td>
                      <strong>Tarea #{falla.tarea_id}</strong>
                    </td>
                    <td>{falla.armador_nombre}</td>
                    <td>
                      {falla.aplique_codigo ? (
                        <Badge bg="info">{falla.aplique_codigo}</Badge>
                      ) : (
                        <span className="text-muted">No especificado</span>
                      )}
                    </td>
                    <td>
                      {falla.cantidad_afectada || 1}
                    </td>
                    <td>
                      <Badge bg={tipoInfo.color}>
                        <FaExclamationTriangle className="me-1" />
                        {tipoInfo.label}
                      </Badge>
                    </td>
                    <td>
                      <div style={{ maxWidth: '300px' }}>
                        {falla.descripcion}
                      </div>
                    </td>
                    <td>
                      {new Date(falla.fecha_reporte).toLocaleDateString()}
                      <br />
                      <small className="text-muted">
                        {new Date(falla.fecha_reporte).toLocaleTimeString()}
                      </small>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Modal para registrar falla */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Registrar Nueva Falla</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Tarea *</Form.Label>
                  <Form.Select
                    name="tarea_id"
                    value={formData.tarea_id}
                    onChange={(e) => handleTareaChange(e.target.value)}
                    required
                  >
                    <option value="">Seleccionar tarea</option>
                    {tareas.map((tarea) => (
                      <option key={tarea.id} value={tarea.id}>
                        Tarea #{tarea.id} - {tarea.armador_nombre} ({tarea.estado})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Tipo de Falla *</Form.Label>
                  <Form.Select
                    name="tipo"
                    value={formData.tipo}
                    onChange={(e) => setFormData({...formData, tipo: e.target.value})}
                    required
                  >
                    <option value="">Seleccionar tipo</option>
                    {tiposFallas.map((tipo) => (
                      <option key={tipo.value} value={tipo.value}>
                        {tipo.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            {apliquesTarea.length > 0 && (
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Aplique Afectado</Form.Label>
                    <Form.Select
                      name="aplique_id"
                      value={formData.aplique_id}
                      onChange={(e) => setFormData({...formData, aplique_id: e.target.value})}
                    >
                      <option value="">Seleccionar aplique (opcional)</option>
                      {apliquesTarea.map((item) => (
                        <option key={item.aplique_id} value={item.aplique_id}>
                          {item.codigo} - {item.descripcion} (Cantidad: {item.cantidad})
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Cantidad Afectada</Form.Label>
                    <Form.Control
                      type="number"
                      min="1"
                      name="cantidad_afectada"
                      value={formData.cantidad_afectada}
                      onChange={(e) => setFormData({...formData, cantidad_afectada: parseInt(e.target.value) || 1})}
                      placeholder="Cantidad de apliques afectados"
                    />
                  </Form.Group>
                </Col>
              </Row>
            )}

            <Form.Group className="mb-3">
              <Form.Label>Descripción *</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                name="descripcion"
                value={formData.descripcion}
                onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                placeholder="Describa detalladamente la falla encontrada..."
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit">
              Registrar Falla
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Fallas; 