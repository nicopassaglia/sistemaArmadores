# Sistema de Gestión de Armadores - Fabrilum

Sistema completo para gestionar el proceso de armado de apliques de luz, incluyendo la administración de armadores, tareas, apliques y seguimiento de fallas.

## Características

- **Gestión de Armadores**: CRUD completo de armadores con información de contacto
- **Gestión de Apliques**: Administración de códigos de apliques con valores de armado
- **Gestión de Tareas**: Creación y seguimiento de tareas con múltiples estados
- **Seguimiento de Fallas**: Registro y análisis de fallas de armado y fábrica
- **Dashboard**: Resumen estadístico del sistema
- **Autenticación**: Sistema de login simple y seguro

## Estados de Tareas

1. **Creada**: Tarea recién creada
2. **En Armado**: Tarea en proceso de armado
3. **Entregada**: Tarea entregada por el armador
4. **Controlada OK**: Tarea controlada sin fallas
5. **Controlada con fallas de armado**: Tarea con fallas del armador
6. **Controlada con fallas de fabrica**: Tarea con fallas de fábrica
7. **Pagada**: Tarea pagada al armador

## Instalación

### Prerrequisitos

- Node.js (versión 14 o superior)
- npm o yarn

### Backend

```bash
cd backend
npm install
npm start
```

El servidor se ejecutará en `http://localhost:5000`

### Frontend

```bash
cd frontend
npm install
npm start
```

La aplicación se abrirá en `http://localhost:3000`

## Configuración Inicial

### Usuario por Defecto

- **Usuario**: admin
- **Contraseña**: admin123

### Datos de Ejemplo

El sistema incluye algunos apliques de ejemplo:
- 100 2205 - $15.50
- 150 1005 - $18.75
- 200 3005 - $22.00

## Uso del Sistema

### 1. Gestión de Armadores

- Crear nuevos armadores con nombre, teléfono y dirección
- Editar información existente
- Eliminar armadores (soft delete)

### 2. Gestión de Apliques

- Registrar nuevos códigos de apliques
- Asignar valores de armado
- Mantener catálogo actualizado

### 3. Gestión de Tareas

- Crear tareas asignando armador y apliques
- Seguir el progreso cambiando estados
- Ver detalles completos de cada tarea

### 4. Seguimiento de Fallas

- Registrar fallas de armado o fábrica
- Asociar fallas a tareas específicas
- Analizar tendencias de fallas

## Estructura de la Base de Datos

### Tablas Principales

- **usuarios**: Autenticación del sistema
- **armadores**: Información de los armadores
- **apliques**: Catálogo de apliques con valores
- **tareas**: Tareas de armado con estados
- **tarea_items**: Items específicos de cada tarea
- **fallas**: Registro de fallas encontradas

## API Endpoints

### Autenticación
- `POST /api/auth/login` - Iniciar sesión

### Armadores
- `GET /api/armadores` - Listar armadores
- `POST /api/armadores` - Crear armador
- `PUT /api/armadores/:id` - Actualizar armador
- `DELETE /api/armadores/:id` - Eliminar armador

### Apliques
- `GET /api/apliques` - Listar apliques
- `POST /api/apliques` - Crear aplique
- `PUT /api/apliques/:id` - Actualizar aplique
- `DELETE /api/apliques/:id` - Eliminar aplique

### Tareas
- `GET /api/tareas` - Listar tareas
- `GET /api/tareas/:id` - Obtener tarea específica
- `POST /api/tareas` - Crear tarea
- `PUT /api/tareas/:id/estado` - Cambiar estado

### Fallas
- `GET /api/fallas` - Listar fallas
- `POST /api/fallas` - Registrar falla
- `GET /api/fallas/stats/overview` - Estadísticas

## Tecnologías Utilizadas

### Backend
- Node.js
- Express.js
- SQLite3
- JWT para autenticación
- bcryptjs para encriptación

### Frontend
- React.js
- React Router
- Bootstrap
- Axios para API calls
- React Icons

## Desarrollo

### Estructura del Proyecto

```
sistema_armadores/
├── backend/
│   ├── routes/
│   ├── middleware/
│   ├── database.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   └── App.js
│   └── package.json
└── README.md
```

### Scripts Disponibles

**Backend:**
- `npm start` - Iniciar servidor
- `npm run dev` - Modo desarrollo con nodemon

**Frontend:**
- `npm start` - Iniciar aplicación React
- `npm run build` - Construir para producción

## Contribución

1. Fork el proyecto
2. Crear una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abrir un Pull Request

## Licencia

Este proyecto es privado para Fabrilum. 