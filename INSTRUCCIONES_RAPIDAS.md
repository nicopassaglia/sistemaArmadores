# 🚀 Instrucciones Rápidas - Sistema de Armadores

## Inicio Rápido

### Opción 1: Script Automático (Recomendado)
```bash
./start.sh
```

### Opción 2: Inicio Manual

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
npm start
```

## Acceso al Sistema

- **URL**: http://localhost:3000
- **Usuario**: admin
- **Contraseña**: admin123

## Funcionalidades Principales

### 1. Dashboard 📊
- Resumen estadístico del sistema
- Contadores de armadores, tareas, apliques y fallas
- Gráficos de estados de tareas y tipos de fallas

### 2. Gestión de Armadores 👥
- Crear, editar y eliminar armadores
- Información: nombre, teléfono, dirección
- Búsqueda y filtrado

### 3. Gestión de Apliques 💡
- Registrar códigos de apliques (ej: 100 2205)
- Asignar valores de armado
- Mantener catálogo actualizado

### 4. Gestión de Tareas 📋
- Crear tareas asignando armador y apliques
- Seguir progreso con 7 estados diferentes
- Ver detalles completos de cada tarea

### 5. Seguimiento de Fallas ⚠️
- Registrar fallas de armado o fábrica
- Asociar a tareas específicas
- Análisis de tendencias

## Estados de Tareas

1. **Creada** - Tarea recién creada
2. **En Armado** - En proceso de armado
3. **Entregada** - Entregada por el armador
4. **Controlada OK** - Sin fallas
5. **Controlada con fallas de armado** - Fallas del armador
6. **Controlada con fallas de fabrica** - Fallas de fábrica
7. **Pagada** - Tarea pagada

## Datos de Ejemplo

El sistema incluye apliques de ejemplo:
- 100 2205 - $15.50
- 150 1005 - $18.75
- 200 3005 - $22.00

## Solución de Problemas

### Error de puerto ocupado
```bash
# Buscar proceso en puerto 5000
lsof -ti:5000
# Matar proceso
kill -9 <PID>
```

### Error de dependencias
```bash
# Limpiar cache de npm
npm cache clean --force
# Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install
```

### Base de datos corrupta
```bash
# Eliminar base de datos
rm backend/database.sqlite
# Reiniciar sistema
./start.sh
```

## Comandos Útiles

```bash
# Ver logs del backend
cd backend && npm run dev

# Construir frontend para producción
cd frontend && npm run build

# Verificar estado de servicios
curl http://localhost:5000/api/health
```

## Soporte

Para problemas técnicos, revisar:
1. Logs en la consola del navegador (F12)
2. Logs del servidor backend
3. Estado de la base de datos
4. Configuración de puertos 