const express = require('express');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Estados válidos
const ESTADOS_VALIDOS = [
  'Creada', 'En Armado', 'Entregada', 'Controlada OK', 
  'Controlada con fallas de armado', 'Controlada con fallas de fabrica', 'Pagada'
];

// Validar si se puede cambiar a un estado anterior
const validarCambioEstado = (estadoActual, nuevoEstado) => {
  const estadosOrden = [
    'Creada',
    'En Armado', 
    'Entregada',
    'Controlada OK',
    'Controlada con fallas de armado',
    'Controlada con fallas de fabrica',
    'Pagada'
  ];

  const indiceActual = estadosOrden.indexOf(estadoActual);
  const indiceNuevo = estadosOrden.indexOf(nuevoEstado);

  // No permitir volver a estados anteriores si ya está entregada
  if (estadoActual === 'Entregada' && indiceNuevo < indiceActual) {
    return false;
  }

  return true;
};

// Obtener todas las tareas con información del armador
router.get('/', authenticateToken, (req, res) => {
  const query = `
    SELECT t.*, a.nombre as armador_nombre, a.telefono as armador_telefono
    FROM tareas t
    JOIN armadores a ON t.armador_id = a.id
    ORDER BY t.fecha_creacion DESC
  `;
  
  db.all(query, (err, tareas) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener tareas' });
    }
    res.json(tareas);
  });
});

// Obtener una tarea específica con sus items
router.get('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  
  // Obtener tarea con información del armador
  db.get(`
    SELECT t.*, a.nombre as armador_nombre, a.telefono as armador_telefono
    FROM tareas t
    JOIN armadores a ON t.armador_id = a.id
    WHERE t.id = ?
  `, [id], (err, tarea) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener tarea' });
    }
    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    // Obtener items de la tarea
            db.all(`
          SELECT ti.*, a.codigo, a.descripcion, ti.valor_armado, ti.cantidad_entregada, ti.fecha_entrega_parcial
          FROM tarea_items ti
          JOIN apliques a ON ti.aplique_id = a.id
          WHERE ti.tarea_id = ?
        `, [id], (err, items) => {
      if (err) {
        return res.status(500).json({ error: 'Error al obtener items de tarea' });
      }
      
      // Calcular valor total de la tarea
      const valorTotal = items.reduce((total, item) => {
        return total + (item.valor_armado * item.cantidad);
      }, 0);
      
      tarea.items = items;
      tarea.valor_total = valorTotal;
      res.json(tarea);
    });
  });
});

// Crear nueva tarea
router.post('/', authenticateToken, (req, res) => {
  const { armador_id, items, observaciones } = req.body;

  if (!armador_id || !items || items.length === 0) {
    return res.status(400).json({ error: 'Armador y items son requeridos' });
  }

  db.serialize(() => {
    db.run('BEGIN TRANSACTION');

    // Crear la tarea
    db.run(`
      INSERT INTO tareas (armador_id, observaciones) VALUES (?, ?)
    `, [armador_id, observaciones], function(err) {
      if (err) {
        db.run('ROLLBACK');
        return res.status(500).json({ error: 'Error al crear tarea' });
      }

      const tarea_id = this.lastID;

      // Insertar items de la tarea
      const insertItem = (index) => {
        if (index >= items.length) {
          db.run('COMMIT');
          return res.status(201).json({ 
            id: tarea_id,
            message: 'Tarea creada correctamente'
          });
        }

        const item = items[index];
        
        // Obtener el valor_armado del aplique
        db.get('SELECT valor_armado FROM apliques WHERE id = ?', [item.aplique_id], (err, aplique) => {
          if (err) {
            db.run('ROLLBACK');
            return res.status(500).json({ error: 'Error al obtener valor del aplique' });
          }
          
          if (!aplique) {
            db.run('ROLLBACK');
            return res.status(400).json({ error: 'Aplique no encontrado' });
          }
          
                    db.run(`
            INSERT INTO tarea_items (tarea_id, aplique_id, cantidad, valor_armado) 
            VALUES (?, ?, ?, ?)
          `, [tarea_id, item.aplique_id, item.cantidad || 1, aplique.valor_armado], function(err) {
            if (err) {
              db.run('ROLLBACK');
              return res.status(500).json({ error: 'Error al crear items de tarea' });
            }
            insertItem(index + 1);
          });
        });
      };

      insertItem(0);
    });
  });
});

// Actualizar estado de tarea
router.put('/:id/estado', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { estado, fecha_entrega, fecha_control, fecha_pago, observaciones } = req.body;

  if (!estado || !ESTADOS_VALIDOS.includes(estado)) {
    return res.status(400).json({ error: 'Estado inválido' });
  }

  // Obtener el estado actual de la tarea para validar
  db.get('SELECT estado FROM tareas WHERE id = ?', [id], (err, tarea) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener estado actual de la tarea' });
    }
    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    // Validar si se puede cambiar al nuevo estado
    if (!validarCambioEstado(tarea.estado, estado)) {
      return res.status(400).json({ 
        error: 'No se puede volver a estados anteriores una vez que la tarea está entregada' 
      });
    }

    let query = 'UPDATE tareas SET estado = ?';
    let params = [estado];

    if (estado === 'Entregada' && fecha_entrega) {
      query += ', fecha_entrega = ?';
      params.push(fecha_entrega);
    }
    if (estado.includes('Controlada') && fecha_control) {
      query += ', fecha_control = ?';
      params.push(fecha_control);
    }
    if (estado === 'Pagada' && fecha_pago) {
      query += ', fecha_pago = ?';
      params.push(fecha_pago);
    }
    if (observaciones) {
      query += ', observaciones = ?';
      params.push(observaciones);
    }

    query += ' WHERE id = ?';
    params.push(id);

    db.run(query, params, function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error al actualizar tarea' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
      }
      res.json({ message: 'Estado de tarea actualizado correctamente' });
    });
  });
});

// Obtener estadísticas de tareas
router.get('/stats/overview', authenticateToken, (req, res) => {
  const query = `
    SELECT 
      estado,
      COUNT(*) as cantidad
    FROM tareas 
    GROUP BY estado
  `;
  
  db.all(query, (err, stats) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener estadísticas' });
    }
    res.json(stats);
  });
});

// Obtener tareas por armador
router.get('/armador/:armador_id', authenticateToken, (req, res) => {
  const { armador_id } = req.params;
  
  const query = `
    SELECT t.*, a.nombre as armador_nombre
    FROM tareas t
    JOIN armadores a ON t.armador_id = a.id
    WHERE t.armador_id = ?
    ORDER BY t.fecha_creacion DESC
  `;
  
  db.all(query, [armador_id], (err, tareas) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener tareas del armador' });
    }
    res.json(tareas);
  });
});

// Obtener estadísticas de apliques por armador (solo pendientes)
router.get('/stats/apliques-armadores', authenticateToken, (req, res) => {
  const query = `
    SELECT 
      a.id as armador_id,
      a.nombre as armador_nombre,
      a.telefono as armador_telefono,
      ap.codigo as aplique_codigo,
      ap.descripcion as aplique_descripcion,
      SUM(ti.cantidad) as cantidad_total,
      SUM(CASE 
        WHEN t.estado IN ('Creada', 'En Armado') THEN (ti.cantidad - COALESCE(ti.cantidad_entregada, 0))
        ELSE 0 
      END) as cantidad_pendiente
    FROM armadores a
    LEFT JOIN tareas t ON a.id = t.armador_id
    LEFT JOIN tarea_items ti ON t.id = ti.tarea_id
    LEFT JOIN apliques ap ON ti.aplique_id = ap.id
    WHERE ap.id IS NOT NULL
    AND t.estado IN ('Creada', 'En Armado')
    AND (ti.cantidad - COALESCE(ti.cantidad_entregada, 0)) > 0
    GROUP BY a.id, a.nombre, a.telefono, ap.id, ap.codigo, ap.descripcion
    ORDER BY a.nombre, ap.codigo
  `;
  
  db.all(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener estadísticas de apliques por armador' });
    }
    res.json(results);
  });
});

// Registrar entrega parcial
router.post('/:id/entrega-parcial', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { items } = req.body; // Array de { aplique_id, cantidad_entregada }

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Debe especificar al menos un item para entregar' });
  }

  // Verificar que la tarea existe
  db.get('SELECT * FROM tareas WHERE id = ?', [id], (err, tarea) => {
    if (err) {
      return res.status(500).json({ error: 'Error en la base de datos' });
    }
    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    // Procesar cada item de entrega
    let processedItems = 0;
    let totalItems = items.length;

    items.forEach((item) => {
      db.get('SELECT * FROM tarea_items WHERE tarea_id = ? AND aplique_id = ?', 
        [id, item.aplique_id], (err, tareaItem) => {
          if (err) {
            return res.status(500).json({ error: 'Error en la base de datos' });
          }
          if (!tareaItem) {
            return res.status(400).json({ error: `Item no encontrado para aplique_id: ${item.aplique_id}` });
          }

          // Verificar que la cantidad a entregar no exceda la cantidad total
          const nuevaCantidadEntregada = (tareaItem.cantidad_entregada || 0) + item.cantidad_entregada;
          if (nuevaCantidadEntregada > tareaItem.cantidad) {
            return res.status(400).json({ 
              error: `Cantidad a entregar excede la cantidad total para aplique_id: ${item.aplique_id}` 
            });
          }

          // Actualizar la cantidad entregada
          db.run(
            'UPDATE tarea_items SET cantidad_entregada = ?, fecha_entrega_parcial = CURRENT_TIMESTAMP WHERE tarea_id = ? AND aplique_id = ?',
            [nuevaCantidadEntregada, id, item.aplique_id],
            function(err) {
              if (err) {
                return res.status(500).json({ error: 'Error actualizando entrega parcial' });
              }
              
              processedItems++;
              if (processedItems === totalItems) {
                // Verificar si toda la tarea está entregada
                db.all('SELECT * FROM tarea_items WHERE tarea_id = ?', [id], (err, allItems) => {
                  if (err) {
                    return res.status(500).json({ error: 'Error verificando estado de tarea' });
                  }
                  
                  const allDelivered = allItems.every(item => 
                    (item.cantidad_entregada || 0) >= item.cantidad
                  );
                  
                  if (allDelivered) {
                    // Actualizar estado de la tarea a "Entregada"
                    db.run('UPDATE tareas SET estado = ?, fecha_entrega = CURRENT_TIMESTAMP WHERE id = ?', 
                      ['Entregada', id], (err) => {
                        if (err) {
                          console.error('Error actualizando estado de tarea:', err);
                        }
                        res.json({ 
                          message: 'Entrega parcial registrada. Tarea completada.',
                          tarea_actualizada: true
                        });
                      });
                  } else {
                    res.json({ 
                      message: 'Entrega parcial registrada correctamente',
                      tarea_actualizada: false
                    });
                  }
                });
              }
            }
          );
        });
    });
  });
});

// Registrar entrega completa (shortcut)
router.post('/:id/entrega-completa', authenticateToken, (req, res) => {
  const { id } = req.params;

  // Verificar que la tarea existe
  db.get('SELECT * FROM tareas WHERE id = ?', [id], (err, tarea) => {
    if (err) {
      return res.status(500).json({ error: 'Error en la base de datos' });
    }
    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    // Obtener todos los items de la tarea
    db.all('SELECT * FROM tarea_items WHERE tarea_id = ?', [id], (err, items) => {
      if (err) {
        return res.status(500).json({ error: 'Error al obtener items de tarea' });
      }

      if (items.length === 0) {
        return res.status(400).json({ error: 'La tarea no tiene items para entregar' });
      }

      // Marcar todos los items como entregados
      let processedItems = 0;
      const totalItems = items.length;

      items.forEach((item) => {
        db.run(
          'UPDATE tarea_items SET cantidad_entregada = ?, fecha_entrega_parcial = CURRENT_TIMESTAMP WHERE tarea_id = ? AND aplique_id = ?',
          [item.cantidad, id, item.aplique_id],
          function(err) {
            if (err) {
              return res.status(500).json({ error: 'Error actualizando entrega completa' });
            }
            
            processedItems++;
            if (processedItems === totalItems) {
              // Actualizar estado de la tarea a "Entregada"
              db.run('UPDATE tareas SET estado = ?, fecha_entrega = CURRENT_TIMESTAMP WHERE id = ?', 
                ['Entregada', id], (err) => {
                  if (err) {
                    console.error('Error actualizando estado de tarea:', err);
                  }
                  res.json({ 
                    message: 'Entrega completa registrada. Tarea marcada como entregada.',
                    tarea_actualizada: true
                  });
                });
            }
          }
        );
      });
    });
  });
});



// Obtener detalles de entrega parcial de una tarea
router.get('/:id/entrega-parcial', authenticateToken, (req, res) => {
  const { id } = req.params;

  const query = `
    SELECT ti.*, a.codigo, a.descripcion, ti.valor_armado
    FROM tarea_items ti
    JOIN apliques a ON ti.aplique_id = a.id
    WHERE ti.tarea_id = ?
    ORDER BY a.codigo
  `;

  db.all(query, [id], (err, items) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener detalles de entrega parcial' });
    }
    res.json(items);
  });
});

module.exports = router; 