const express = require('express');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Obtener todos los armadores
router.get('/', authenticateToken, (req, res) => {
  db.all('SELECT * FROM armadores WHERE activo = 1 ORDER BY nombre', (err, armadores) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener armadores' });
    }
    res.json(armadores);
  });
});

// Obtener un armador por ID
router.get('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  
  db.get('SELECT * FROM armadores WHERE id = ? AND activo = 1', [id], (err, armador) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener armador' });
    }
    if (!armador) {
      return res.status(404).json({ error: 'Armador no encontrado' });
    }
    res.json(armador);
  });
});

// Crear nuevo armador
router.post('/', authenticateToken, (req, res) => {
  const { nombre, telefono, direccion } = req.body;

  if (!nombre) {
    return res.status(400).json({ error: 'El nombre es requerido' });
  }

  db.run(
    'INSERT INTO armadores (nombre, telefono, direccion) VALUES (?, ?, ?)',
    [nombre, telefono, direccion],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error al crear armador' });
      }
      res.status(201).json({ 
        id: this.lastID,
        nombre,
        telefono,
        direccion
      });
    }
  );
});

// Actualizar armador
router.put('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { nombre, telefono, direccion } = req.body;

  if (!nombre) {
    return res.status(400).json({ error: 'El nombre es requerido' });
  }

  db.run(
    'UPDATE armadores SET nombre = ?, telefono = ?, direccion = ? WHERE id = ?',
    [nombre, telefono, direccion, id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error al actualizar armador' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Armador no encontrado' });
      }
      res.json({ message: 'Armador actualizado correctamente' });
    }
  );
});

// Eliminar armador (soft delete)
router.delete('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;

  db.run('UPDATE armadores SET activo = 0 WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar armador' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Armador no encontrado' });
    }
    res.json({ message: 'Armador eliminado correctamente' });
  });
});

module.exports = router; 