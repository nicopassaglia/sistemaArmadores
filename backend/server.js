const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const armadoresRoutes = require('./routes/armadores');
const tareasRoutes = require('./routes/tareas');
const apliquesRoutes = require('./routes/apliques');
const fallasRoutes = require('./routes/fallas');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/armadores', armadoresRoutes);
app.use('/api/tareas', tareasRoutes);
app.use('/api/apliques', apliquesRoutes);
app.use('/api/fallas', fallasRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Sistema de Armadores funcionando' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Algo salió mal!' });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
}); 