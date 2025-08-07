import React, { useState, useEffect } from 'react';
import { 
  Table, Button, Modal, Form, Alert, Badge,
  Card, Row, Col, InputGroup, Dropdown
} from 'react-bootstrap';
import axios from 'axios';
import { FaPlus, FaEdit, FaEye, FaSearch, FaCog } from 'react-icons/fa';

const Tareas = () => {
  const [tareas, setTareas] = useState([]);
  const [armadores, setArmadores] = useState([]);
  const [apliques, setApliques] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedTarea, setSelectedTarea] = useState(null);
  const [showEntregaModal, setShowEntregaModal] = useState(false);
  const [entregaData, setEntregaData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    armador_id: '',
    items: [{ aplique_id: '', cantidad: 1 }],
    observaciones: ''
  });

  const estados = [
    'Creada', 'En Armado', 'Entregada', 'Controlada OK', 
    'Controlada con fallas de armado', 'Controlada con fallas de fabrica', 'Pagada'
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tareasRes, armadoresRes, apliquesRes] = await Promise.all([
        axios.get('/tareas'),
        axios.get('/armadores'),
        axios.get('/apliques')
      ]);
      
      setTareas(tareasRes.data);
      setArmadores(armadoresRes.data);
      setApliques(apliquesRes.data);
    } catch (error) {
      setError('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await axios.post('/tareas', formData);
      setSuccess('Tarea creada correctamente');
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      setError(error.response?.data?.error || 'Error al crear tarea');
    }
  };

  const handleEntregaParcial = async (tarea) => {
    try {
      const response = await axios.get(`/tareas/${tarea.id}/entrega-parcial`);
      setEntregaData(response.data);
      setSelectedTarea(tarea);
      setShowEntregaModal(true);
    } catch (error) {
      setError('Error al cargar datos para entrega parcial');
    }
  };

  const handleEntregaCompleta = async (tarea) => {
    if (!window.confirm('¿Está seguro que desea marcar toda la tarea como entregada? Esta acción no se puede deshacer.')) {
      return;
    }

    try {
      const response = await axios.post(`/tareas/${tarea.id}/entrega-completa`);
      setSuccess(response.data.message);
      fetchData(); // Recargar datos
    } catch (error) {
      setError(error.response?.data?.error || 'Error al registrar entrega completa');
    }
  };

  const handleStatusChange = async (tareaId, newStatus) => {
    try {
      await axios.put(`/tareas/${tareaId}/estado`, { estado: newStatus });
      setSuccess('Estado actualizado correctamente');
      fetchData();
    } catch (error) {
      setError(error.response?.data?.error || 'Error al actualizar estado');
    }
  };

  const handleViewDetail = async (tarea) => {
    try {
      const response = await axios.get(`/tareas/${tarea.id}`);
      setSelectedTarea(response.data);
      setShowDetailModal(true);
    } catch (error) {
      setError('Error al cargar detalles de la tarea');
    }
  };

  const handleSubmitEntrega = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const itemsToDeliver = entregaData
      .filter(item => item.cantidad_a_entregar > 0)
      .map(item => ({
        aplique_id: item.aplique_id,
        cantidad_entregada: item.cantidad_a_entregar
      }));

    if (itemsToDeliver.length === 0) {
      setError('Debe especificar al menos una cantidad a entregar');
      return;
    }

    try {
      const response = await axios.post(`/tareas/${selectedTarea.id}/entrega-parcial`, {
        items: itemsToDeliver
      });
      
      setSuccess(response.data.message);
      setShowEntregaModal(false);
      fetchData(); // Recargar datos
    } catch (error) {
      setError(error.response?.data?.error || 'Error al registrar entrega parcial');
    }
  };

  const resetForm = () => {
    setFormData({
      armador_id: '',
      items: [{ aplique_id: '', cantidad: 1 }],
      observaciones: ''
    });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { aplique_id: '', cantidad: 1 }]
    });
  };

  const removeItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const updateItem = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    setFormData({ ...formData, items: newItems });
  };

  const getStatusBadgeVariant = (estado) => {
    const variants = {
      'Creada': 'secondary',
      'En Armado': 'warning',
      'Entregada': 'info',
      'Controlada OK': 'success',
      'Controlada con fallas de armado': 'danger',
      'Controlada con fallas de fabrica': 'danger',
      'Pagada': 'primary'
    };
    return variants[estado] || 'secondary';
  };

  const filteredTareas = tareas.filter(tarea =>
    tarea.armador_nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tarea.id.toString().includes(searchTerm)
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
        <h1>Gestión de Tareas</h1>
        <p className="text-muted">Administrar tareas de armado</p>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Card>
        <Card.Header>
          <Row className="align-items-center">
            <Col>
              <h5 className="mb-0">Lista de Tareas</h5>
            </Col>
            <Col xs="auto">
              <Button variant="primary" onClick={() => setShowModal(true)}>
                <FaPlus /> Nueva Tarea
              </Button>
            </Col>
          </Row>
        </Card.Header>
        <Card.Body className="pb-5">
          <InputGroup className="mb-3">
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Buscar tareas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>

          <Table responsive striped className="mb-3">
            <thead>
              <tr>
                <th>ID</th>
                <th>Armador</th>
                <th>Estado</th>
                <th>Fecha Creación</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredTareas.map((tarea) => (
                <tr key={tarea.id}>
                  <td>{tarea.id}</td>
                  <td>
                    <strong>{tarea.armador_nombre}</strong>
                    <br />
                    <small className="text-muted">{tarea.armador_telefono}</small>
                  </td>
                  <td>
                    <Badge bg={getStatusBadgeVariant(tarea.estado)}>
                      {tarea.estado}
                    </Badge>
                  </td>
                  <td>
                    {new Date(tarea.fecha_creacion).toLocaleDateString()}
                  </td>
                  <td>
                    <Button
                      variant="outline-info"
                      size="sm"
                      className="me-2"
                      onClick={() => handleViewDetail(tarea)}
                    >
                      <FaEye />
                    </Button>
                    <Dropdown align="end">
                      <Dropdown.Toggle variant="outline-secondary" size="sm">
                        <FaCog />
                      </Dropdown.Toggle>
                      <Dropdown.Menu style={{ maxHeight: '200px', overflowY: 'auto' }}>
                        {estados.map((estado) => {
                          const estadosOrden = [
                            'Creada', 'En Armado', 'Entregada', 'Controlada OK', 
                            'Controlada con fallas de armado', 'Controlada con fallas de fabrica', 'Pagada'
                          ];
                          const indiceActual = estadosOrden.indexOf(tarea.estado);
                          const indiceNuevo = estadosOrden.indexOf(estado);
                          const esEstadoAnterior = indiceNuevo < indiceActual;
                          const estaEntregada = tarea.estado === 'Entregada';
                          
                          return (
                            <Dropdown.Item
                              key={estado}
                              onClick={() => handleStatusChange(tarea.id, estado)}
                              disabled={tarea.estado === estado || (estaEntregada && esEstadoAnterior)}
                            >
                              Cambiar a: {estado}
                              {estaEntregada && esEstadoAnterior && (
                                <span className="text-muted ms-2">(No permitido)</span>
                              )}
                            </Dropdown.Item>
                          );
                        })}
                      </Dropdown.Menu>
                    </Dropdown>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Nueva Tarea</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Armador *</Form.Label>
              <Form.Select
                name="armador_id"
                value={formData.armador_id}
                onChange={(e) => setFormData({...formData, armador_id: e.target.value})}
                required
              >
                <option value="">Seleccionar armador</option>
                {armadores.map((armador) => (
                  <option key={armador.id} value={armador.id}>
                    {armador.nombre}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Items de la Tarea</Form.Label>
              {formData.items.map((item, index) => (
                <Row key={index} className="mb-2">
                  <Col md={6}>
                    <Form.Select
                      value={item.aplique_id}
                      onChange={(e) => updateItem(index, 'aplique_id', e.target.value)}
                      required
                    >
                      <option value="">Seleccionar aplique</option>
                      {apliques.map((aplique) => (
                        <option key={aplique.id} value={aplique.id}>
                          {aplique.codigo} - {aplique.descripcion}
                        </option>
                      ))}
                    </Form.Select>
                  </Col>
                  <Col md={3}>
                    <Form.Control
                      type="number"
                      min="1"
                      value={item.cantidad}
                      onChange={(e) => updateItem(index, 'cantidad', parseInt(e.target.value))}
                      placeholder="Cantidad"
                      required
                    />
                  </Col>
                  <Col md={3}>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => removeItem(index)}
                      disabled={formData.items.length === 1}
                    >
                      Eliminar
                    </Button>
                  </Col>
                </Row>
              ))}
              <Button variant="outline-primary" size="sm" onClick={addItem}>
                Agregar Item
              </Button>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Observaciones</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="observaciones"
                value={formData.observaciones}
                onChange={(e) => setFormData({...formData, observaciones: e.target.value})}
                placeholder="Observaciones adicionales"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit">
              Crear Tarea
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={showDetailModal} onHide={() => setShowDetailModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Detalles de Tarea #{selectedTarea?.id}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedTarea && (
            <div>
              <Row>
                <Col md={6}>
                  <h6>Información General</h6>
                  <p><strong>Armador:</strong> {selectedTarea.armador_nombre}</p>
                  <p><strong>Estado:</strong> 
                    <Badge bg={getStatusBadgeVariant(selectedTarea.estado)} className="ms-2">
                      {selectedTarea.estado}
                    </Badge>
                  </p>
                  <p><strong>Fecha Creación:</strong> {new Date(selectedTarea.fecha_creacion).toLocaleString()}</p>
                  {selectedTarea.fecha_entrega && (
                    <p><strong>Fecha Entrega:</strong> {new Date(selectedTarea.fecha_entrega).toLocaleString()}</p>
                  )}
                  {selectedTarea.observaciones && (
                    <p><strong>Observaciones:</strong> {selectedTarea.observaciones}</p>
                  )}
                </Col>
                <Col md={6}>
                  <h6>Items de la Tarea</h6>
                  <Table size="sm">
                    <thead>
                      <tr>
                        <th>Código</th>
                        <th>Descripción</th>
                        <th>Cantidad</th>
                        <th>Entregado</th>
                        <th>Valor Unit.</th>
                        <th>Valor Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedTarea.items?.map((item, index) => {
                        const isCompletamenteEntregado = (item.cantidad_entregada || 0) >= item.cantidad;
                        const isParcialmenteEntregado = (item.cantidad_entregada || 0) > 0 && !isCompletamenteEntregado;
                        return (
                          <tr key={index}>
                            <td>{item.codigo}</td>
                            <td>{item.descripcion}</td>
                            <td>{item.cantidad}</td>
                            <td>
                              {item.cantidad_entregada || 0} / {item.cantidad}
                              {isCompletamenteEntregado && (
                                <Badge bg="success" className="ms-1">✓</Badge>
                              )}
                              {isParcialmenteEntregado && (
                                <Badge bg="warning" className="ms-1">⚠</Badge>
                              )}
                            </td>
                            <td>${item.valor_armado}</td>
                            <td>${(item.valor_armado * item.cantidad).toFixed(2)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                  {selectedTarea.valor_total && (
                    <div className="mt-3 text-end">
                      <h6 className="text-primary">
                        Valor Total de la Tarea: ${selectedTarea.valor_total.toFixed(2)}
                      </h6>
                    </div>
                  )}
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          {selectedTarea && selectedTarea.estado === 'En Armado' && (
            <Button 
              variant="warning" 
              onClick={() => handleEntregaParcial(selectedTarea)}
            >
              Registrar Entrega Parcial
            </Button>
          )}
          {selectedTarea && selectedTarea.estado === 'En Armado' && (
            <Button 
              variant="success" 
              onClick={() => handleEntregaCompleta(selectedTarea)}
            >
              Registrar Entrega Completa
            </Button>
          )}
          <Button variant="secondary" onClick={() => setShowDetailModal(false)}>
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showEntregaModal} onHide={() => setShowEntregaModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Registrar Entrega Parcial - Tarea #{selectedTarea?.id}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmitEntrega}>
          <Modal.Body>
            {entregaData.length > 0 ? (
              <div>
                <p className="text-muted mb-3">
                  Especifique cuántos apliques de cada tipo está entregando el armador:
                </p>
                <Table responsive>
                  <thead>
                    <tr>
                      <th>Aplique</th>
                      <th>Descripción</th>
                      <th>Total Asignado</th>
                      <th>Ya Entregado</th>
                      <th>Pendiente</th>
                      <th>Cantidad a Entregar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entregaData.map((item, index) => {
                      const pendiente = item.cantidad - (item.cantidad_entregada || 0);
                      return (
                        <tr key={index}>
                          <td>
                            <Badge bg="info">{item.codigo}</Badge>
                          </td>
                          <td>{item.descripcion}</td>
                          <td>{item.cantidad}</td>
                          <td>{item.cantidad_entregada || 0}</td>
                          <td>
                            <Badge bg="warning">{pendiente}</Badge>
                          </td>
                          <td>
                            <Form.Control
                              type="number"
                              min="0"
                              max={pendiente}
                              value={item.cantidad_a_entregar || 0}
                              onChange={(e) => {
                                const newData = [...entregaData];
                                newData[index].cantidad_a_entregar = parseInt(e.target.value) || 0;
                                setEntregaData(newData);
                              }}
                              disabled={pendiente === 0}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              </div>
            ) : (
              <div className="text-center">
                <div className="spinner-border" role="status">
                  <span className="visually-hidden">Cargando...</span>
                </div>
              </div>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEntregaModal(false)}>
              Cancelar
            </Button>
            <Button variant="warning" type="submit" disabled={entregaData.length === 0}>
              Registrar Entrega
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Tareas; 