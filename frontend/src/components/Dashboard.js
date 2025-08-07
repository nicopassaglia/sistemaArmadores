import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Badge, Table } from 'react-bootstrap';
import axios from 'axios';
import { FaUsers, FaTasks, FaLightbulb, FaExclamationTriangle } from 'react-icons/fa';

const Dashboard = () => {
  const [stats, setStats] = useState({
    armadores: 0,
    tareas: [],
    apliques: 0,
    fallas: []
  });
  const [apliquesArmadores, setApliquesArmadores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [armadoresRes, tareasRes, apliquesRes, fallasRes, apliquesArmadoresRes] = await Promise.all([
          axios.get('/armadores'),
          axios.get('/tareas/stats/overview'),
          axios.get('/apliques'),
          axios.get('/fallas/stats/overview'),
          axios.get('/tareas/stats/apliques-armadores')
        ]);

        setStats({
          armadores: armadoresRes.data.length,
          tareas: tareasRes.data,
          apliques: apliquesRes.data.length,
          fallas: fallasRes.data
        });
        setApliquesArmadores(apliquesArmadoresRes.data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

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
        <h1>Dashboard</h1>
        <p className="text-muted">Resumen del sistema de armadores</p>
      </div>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <FaUsers size={30} className="text-primary mb-2" />
              <h3>{stats.armadores}</h3>
              <p className="text-muted mb-0">Armadores Activos</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <FaTasks size={30} className="text-warning mb-2" />
              <h3>{stats.tareas.reduce((sum, t) => sum + t.cantidad, 0)}</h3>
              <p className="text-muted mb-0">Total Tareas</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <FaLightbulb size={30} className="text-info mb-2" />
              <h3>{stats.apliques}</h3>
              <p className="text-muted mb-0">Apliques</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <FaExclamationTriangle size={30} className="text-danger mb-2" />
              <h3>{stats.fallas.reduce((sum, f) => sum + f.cantidad, 0)}</h3>
              <p className="text-muted mb-0">Fallas Reportadas</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Tareas por Estado y Fallas por Tipo */}
      <Row className="mb-4">
        <Col md={6}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Tareas por Estado</h5>
            </Card.Header>
            <Card.Body>
              {stats.tareas.map((tarea) => (
                <div key={tarea.estado} className="d-flex justify-content-between align-items-center mb-2">
                  <span>{tarea.estado}</span>
                  <Badge bg={getStatusBadgeVariant(tarea.estado)}>
                    {tarea.cantidad}
                  </Badge>
                </div>
              ))}
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Fallas por Tipo</h5>
            </Card.Header>
            <Card.Body>
              {stats.fallas.map((falla) => (
                <div key={falla.tipo} className="d-flex justify-content-between align-items-center mb-2">
                  <span className="text-capitalize">{falla.tipo}</span>
                  <Badge bg={falla.tipo === 'armado' ? 'warning' : 'danger'}>
                    {falla.cantidad}
                  </Badge>
                </div>
              ))}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Tabla de Apliques en Armadores (Solo Pendientes) */}
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Apliques en la Calle (Pendientes)</h5>
            </Card.Header>
            <Card.Body>
              {apliquesArmadores.length > 0 ? (
                <Table responsive striped>
                  <thead>
                    <tr>
                      <th>Armador</th>
                      <th>Teléfono</th>
                      <th>Aplique</th>
                      <th>Descripción</th>
                      <th>Cantidad Pendiente</th>
                    </tr>
                  </thead>
                  <tbody>
                    {apliquesArmadores.map((item, index) => (
                      <tr key={index}>
                        <td>
                          <strong>{item.armador_nombre}</strong>
                        </td>
                        <td>{item.armador_telefono}</td>
                        <td>
                          <Badge bg="info">{item.aplique_codigo}</Badge>
                        </td>
                        <td>
                          <div style={{ maxWidth: '200px' }}>
                            {item.aplique_descripcion}
                          </div>
                        </td>
                        <td>
                          <Badge bg="warning" size="lg">{item.cantidad_pendiente}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <div className="text-center text-muted">
                  <p>No hay apliques pendientes en armadores</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard; 