const express = require('express');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Tipos de fallas válidos
const TIPOS_FALLAS = ['armado', 'fabrica'];

// Obtener todas las fallas
router.get('/', authenticateToken, (req, res) => {
  const query = `
    SELECT f.*, t.id as tarea_id, a.nombre as armador_nombre, 
           ap.codigo as aplique_codigo, ap.descripcion as aplique_descripcion
    FROM fallas f
    JOIN tareas t ON f.tarea_id = t.id
    JOIN armadores a ON t.armador_id = a.id
    LEFT JOIN apliques ap ON f.aplique_id = ap.id
    ORDER BY f.fecha_reporte DESC
  `;
  
  db.all(query, (err, fallas) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener fallas' });
    }
    res.json(fallas);
  });
});

// Obtener fallas por tarea
router.get('/tarea/:tarea_id', authenticateToken, (req, res) => {
  const { tarea_id } = req.params;
  
  db.all('SELECT * FROM fallas WHERE tarea_id = ? ORDER BY fecha_reporte DESC', [tarea_id], (err, fallas) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener fallas de la tarea' });
    }
    res.json(fallas);
  });
});

// Crear nueva falla
router.post('/', authenticateToken, (req, res) => {
  const { tarea_id, aplique_id, tipo, descripcion, cantidad_afectada } = req.body;

  if (!tarea_id || !tipo || !descripcion) {
    return res.status(400).json({ error: 'Tarea, tipo y descripción son requeridos' });
  }

  if (!TIPOS_FALLAS.includes(tipo)) {
    return res.status(400).json({ error: 'Tipo de falla inválido' });
  }

  db.run(
    'INSERT INTO fallas (tarea_id, aplique_id, tipo, descripcion, cantidad_afectada) VALUES (?, ?, ?, ?, ?)',
    [tarea_id, aplique_id || null, tipo, descripcion, cantidad_afectada || 1],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error al crear falla' });
      }
      res.status(201).json({ 
        id: this.lastID,
        tarea_id,
        aplique_id,
        tipo,
        descripcion,
        cantidad_afectada: cantidad_afectada || 1,
        message: 'Falla registrada correctamente'
      });
    }
  );
});

// Obtener estadísticas de fallas
router.get('/stats/overview', authenticateToken, (req, res) => {
  const query = `
    SELECT 
      tipo,
      COUNT(*) as cantidad
    FROM fallas 
    GROUP BY tipo
  `;
  
  db.all(query, (err, stats) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener estadísticas de fallas' });
    }
    res.json(stats);
  });
});

// Obtener fallas por armador
router.get('/armador/:armador_id', authenticateToken, (req, res) => {
  const { armador_id } = req.params;
  
  const query = `
    SELECT f.*, t.id as tarea_id, a.nombre as armador_nombre,
           ap.codigo as aplique_codigo, ap.descripcion as aplique_descripcion
    FROM fallas f
    JOIN tareas t ON f.tarea_id = t.id
    JOIN armadores a ON t.armador_id = a.id
    LEFT JOIN apliques ap ON f.aplique_id = ap.id
    WHERE t.armador_id = ?
    ORDER BY f.fecha_reporte DESC
  `;
  
  db.all(query, [armador_id], (err, fallas) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener fallas del armador' });
    }
    res.json(fallas);
  });
});

// Obtener resumen de fallas por período
router.get('/stats/periodo', authenticateToken, (req, res) => {
  const { fecha_inicio, fecha_fin } = req.query;
  
  let query = `
    SELECT 
      f.tipo,
      COUNT(*) as cantidad,
      a.nombre as armador_nombre
    FROM fallas f
    JOIN tareas t ON f.tarea_id = t.id
    JOIN armadores a ON t.armador_id = a.id
  `;
  
  let params = [];
  
  if (fecha_inicio && fecha_fin) {
    query += ' WHERE f.fecha_reporte BETWEEN ? AND ?';
    params = [fecha_inicio, fecha_fin];
  }
  
  query += ' GROUP BY f.tipo, a.nombre ORDER BY cantidad DESC';
  
  db.all(query, params, (err, stats) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener estadísticas por período' });
    }
    res.json(stats);
  });
});

// Obtener estadísticas de fallas por aplique
router.get('/stats/apliques', authenticateToken, (req, res) => {
  const query = `
    SELECT 
      f.aplique_id,
      a.codigo,
      a.descripcion,
      f.tipo,
      COUNT(*) as cantidad_fallas,
      SUM(f.cantidad_afectada) as total_afectado
    FROM fallas f
    LEFT JOIN apliques a ON f.aplique_id = a.id
    WHERE f.aplique_id IS NOT NULL
    GROUP BY f.aplique_id, f.tipo
    ORDER BY cantidad_fallas DESC
  `;
  
  db.all(query, (err, stats) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener estadísticas por aplique' });
    }
    res.json(stats);
  });
});

// Obtener fallas detalladas con información del aplique
router.get('/detalle/:tarea_id', authenticateToken, (req, res) => {
  const { tarea_id } = req.params;
  
  const query = `
    SELECT 
      f.*,
      a.codigo as aplique_codigo,
      a.descripcion as aplique_descripcion
    FROM fallas f
    LEFT JOIN apliques a ON f.aplique_id = a.id
    WHERE f.tarea_id = ?
    ORDER BY f.fecha_reporte DESC
  `;
  
  db.all(query, [tarea_id], (err, fallas) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener fallas detalladas' });
    }
    res.json(fallas);
  });
});

module.exports = router; 