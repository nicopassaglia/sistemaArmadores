const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../database');
const { JWT_SECRET, authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Login
router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Usuario y contraseña son requeridos' });
  }

  db.get('SELECT * FROM usuarios WHERE username = ?', [username], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Error en la base de datos' });
    }

    if (!user) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }

    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
      expiresIn: '24h'
    });

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username
      }
    });
  });
});

// Verificar token
router.get('/verify', authenticateToken, (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      username: req.user.username
    }
  });
});

// Obtener todos los usuarios (solo admin)
router.get('/usuarios', authenticateToken, (req, res) => {
  // Verificar que el usuario sea admin
  if (req.user.username !== 'admin') {
    return res.status(403).json({ error: 'Acceso denegado. Solo administradores pueden ver usuarios.' });
  }

  db.all('SELECT id, username, created_at FROM usuarios WHERE activo = 1 ORDER BY created_at DESC', (err, usuarios) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener usuarios' });
    }
    res.json(usuarios);
  });
});

// Crear nuevo usuario (solo admin)
router.post('/usuarios', authenticateToken, (req, res) => {
  // Verificar que el usuario sea admin
  if (req.user.username !== 'admin') {
    return res.status(403).json({ error: 'Acceso denegado. Solo administradores pueden crear usuarios.' });
  }

  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Usuario y contraseña son requeridos' });
  }

  if (username.length < 3) {
    return res.status(400).json({ error: 'El nombre de usuario debe tener al menos 3 caracteres' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
  }

  // Verificar que el usuario no exista
  db.get('SELECT id FROM usuarios WHERE username = ?', [username], (err, existingUser) => {
    if (err) {
      return res.status(500).json({ error: 'Error en la base de datos' });
    }

    if (existingUser) {
      return res.status(400).json({ error: 'El nombre de usuario ya existe' });
    }

    // Crear el nuevo usuario
    const hashedPassword = bcrypt.hashSync(password, 10);
    
    db.run('INSERT INTO usuarios (username, password) VALUES (?, ?)', [username, hashedPassword], function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error al crear usuario' });
      }
      
      res.status(201).json({
        id: this.lastID,
        username,
        message: 'Usuario creado correctamente'
      });
    });
  });
});

// Eliminar usuario (solo admin)
router.delete('/usuarios/:id', authenticateToken, (req, res) => {
  // Verificar que el usuario sea admin
  if (req.user.username !== 'admin') {
    return res.status(403).json({ error: 'Acceso denegado. Solo administradores pueden eliminar usuarios.' });
  }

  const { id } = req.params;

  // No permitir eliminar el usuario admin
  if (parseInt(id) === 1) {
    return res.status(400).json({ error: 'No se puede eliminar el usuario administrador' });
  }

  // No permitir eliminarse a sí mismo
  if (parseInt(id) === req.user.id) {
    return res.status(400).json({ error: 'No se puede eliminar su propio usuario' });
  }

  db.run('UPDATE usuarios SET activo = 0 WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar usuario' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json({ message: 'Usuario eliminado correctamente' });
  });
});

module.exports = router; 