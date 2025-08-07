#!/bin/bash

echo "🚀 Iniciando Sistema de Armadores..."

# Verificar si Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Error: Node.js no está instalado"
    exit 1
fi

# Verificar si npm está instalado
if ! command -v npm &> /dev/null; then
    echo "❌ Error: npm no está instalado"
    exit 1
fi

echo "📦 Instalando dependencias del backend..."
cd backend
npm install

echo "📦 Instalando dependencias del frontend..."
cd ../frontend
npm install

echo "🔧 Inicializando base de datos..."
cd ../backend
node init.js &
BACKEND_PID=$!

# Esperar un momento para que el backend se inicialice
sleep 3

echo "🌐 Iniciando servidor backend..."
cd ../backend
npm start &
BACKEND_PID=$!

echo "⚛️  Iniciando aplicación frontend..."
cd ../frontend
npm start &
FRONTEND_PID=$!

echo "✅ Sistema iniciado correctamente!"
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend: http://localhost:5000"
echo "👤 Usuario: admin | Contraseña: admin123"
echo ""
echo "Presiona Ctrl+C para detener ambos servicios"

# Función para limpiar procesos al salir
cleanup() {
    echo ""
    echo "🛑 Deteniendo servicios..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit 0
}

# Capturar señal de interrupción
trap cleanup SIGINT

# Mantener el script ejecutándose
wait 