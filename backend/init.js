const { initDatabase } = require('./database');

async function startServer() {
  try {
    console.log('Inicializando base de datos...');
    await initDatabase();
    console.log('Base de datos inicializada correctamente');
    
    console.log('Iniciando servidor...');
    require('./server');
  } catch (error) {
    console.error('Error al inicializar:', error);
    process.exit(1);
  }
}

startServer(); 