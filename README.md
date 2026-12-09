Descripción
Gestor de Notas es una aplicación web Full Stack que permite crear, consultar, editar, eliminar y organizar notas mediante categorías. Integra una interfaz en React, una API REST con Express y una base de datos relacional MariaDB.

El proyecto reúne conceptos de desarrollo web, operaciones CRUD, autenticación mediante JSON Web Tokens (JWT) y persistencia de datos.


Funcionalidades
- Registro de usuarios e inicio y cierre de sesión.
- Creación de notas con título, contenido y categoría.
- Listado, edición y eliminación de notas.
- Filtrado por categoría y restablecimiento de filtros.
- Búsqueda parcial por categoría disponible en la API.
- Hash de contraseñas mediante bcryptjs.
- Validación de JWT en las operaciones de creación, edición y eliminación.
- Comprobación de propiedad de las notas al editar o eliminar.


Tecnologías
Capa	Tecnologías
Frontend	React 18, Vite 6, JavaScript, HTML, CSS
Backend	Node.js, Express 4, CORS
Base de datos	MariaDB, SQL, mysql2
Autenticación	JWT, bcryptjs
Control de versiones	Git, GitHub


Arquitectura
```mermaid
flowchart LR
    A[React + Vite] <-->|HTTP / JSON| B[Node.js + Express]
    B <-->|mysql2 / SQL| C[(MariaDB)]
```
📁 Estructura del proyecto
Gestor-Notas/
├── backend/
│   ├── db_setup.sql
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
├── fronted/
│   └── api/
│       ├── public/
│       ├── src/
│       │   ├── App.jsx
│       │   ├── App.css
│       │   ├── index.css
│       │   └── main.jsx
│       ├── index.html
│       ├── package.json
│       └── vite.config.js
├── .gitignore
└── README.md


Instalación y ejecución local
Requisitos
- Git
- Node.js 22 LTS y npm (versión recomendada)
- MariaDB Server
1. Clonar el repositorio
git clone https://github.com/luigi3d3/Gestor-Notas.git
cd Gestor-Notas
2. Configurar la base de datos
Inicia MariaDB. En Ubuntu con el servicio instalado:
sudo service mariadb start
Revisa backend/db_setup.sql antes de ejecutarlo. Unifica el nombre de la base de datos con el de backend/server.js y sustituye las instrucciones de creación de usuario y permisos por una cuenta local con privilegios limitados a la base de datos del proyecto. No utilices credenciales publicadas ni permisos globales.

Una vez adaptado el script, ejecútalo con una cuenta administradora local, por ejemplo:
sudo mariadb < backend/db_setup.sql
3. Configurar el backend
cd backend
npm ci
Antes de iniciar el servidor, adapta server.js para leer las credenciales y la clave JWT mediante process.env en lugar de valores escritos directamente en el código. Crea un archivo backend/.env local con estas variables de ejemplo (usa valores propios):
DB_HOST=127.0.0.1
DB_USER=usuario_local
DB_PASSWORD=REEMPLAZAR
DB_NAME=gestor_nota
JWT_SECRET=REEMPLAZAR_POR_UN_SECRETO_ALEATORIO
Estos nombres de variables son una propuesta de configuración: la versión actual requiere modificar el código para utilizarlos. No publiques el archivo .env.

Con Node.js 22, después de adaptar el código:
node --env-file=.env server.js
API: http://localhost:3000
4. Configurar el frontend
Abre otra terminal desde la raíz del proyecto:
cd fronted/api
npm ci
npm run dev
Abre la dirección indicada por Vite (normalmente http://localhost:5173).
🔌 API REST
Método	Endpoint	Descripción	JWT requerido actualmente
POST	/register	Registrar usuario	No
POST	/login	Iniciar sesión	No
GET	/notes	Listar notas	No
GET	/notes/filter?category=...	Filtrar por categoría	No
GET	/notes/search?category=...	Buscar coincidencias parciales	No
POST	/notes	Crear nota	Sí
PUT	/notes/:id	Actualizar nota propia	Sí
DELETE	/notes/:id	Eliminar nota propia	Sí


Las rutas que requieren autenticación reciben el encabezado Authorization: Bearer <token>. Los tokens emitidos al iniciar sesión tienen una duración de una hora.
 Modelo de datos
```mermaid
erDiagram
    USERS ||--o{ NOTES : posee
    USERS {
        int id PK
        varchar name
        varchar email UK
        varchar password
    }
    NOTES {
        int id PK
        varchar title
        text content
        varchar category
        int user_id FK
    }
```


Estado y próximas mejoras
Proyecto en desarrollo, destinado a pruebas locales. No está preparado para producción.
- [ ] Externalizar credenciales y clave JWT.
- [ ] Proteger las consultas de notas y limitar resultados al usuario autenticado.
- [ ] Unificar la configuración de la base de datos.
- [ ] Completar la respuesta del endpoint /protected.
- [ ] Mejorar el diseño y la adaptación a dispositivos móviles.
- [ ] Incorporar pruebas automatizadas.
- [ ] Preparar el despliegue.
Autor
Luigino Loayza — Desarrollo Full Stack

GitHub: @luigi3d3
Proyecto de desarrollo web con React, Node.js, Express y MariaDB.