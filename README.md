# FORJA GYM · Frontend

Sitio web de **FORJA GYM**, un gimnasio con registro de usuarios, reserva de clases, tienda con carrito y pagos con Mercado Pago.

|                                       |                                                            |
| ------------------------------------- | ---------------------------------------------------------- |
| **Sitio**                             | https://forja-gym-rc.netlify.app                           |
| **API**                               | https://forja-gym-backend.onrender.com/api                 |
| **Documentación de la API (Postman)** | https://documenter.getpostman.com/view/29495394/2sBYPy1BHm |
| **Repositorio del backend**           | https://github.com/stefanmdev/forja-gym-backend            |

## Funcionalidades

**Sitio público**

- Inicio con planes, servicios, productos destacados, profesores, testimonios, clima actual (Open-Meteo) y publicidad de marcas.
- Detalle de cada plan con foto y formulario de consulta.
- Tienda con búsqueda, filtro por categoría, orden y paginación.
- Carrito guardado en la base, también sin iniciar sesión.
- Contacto, Acerca de nosotros y página 404.

**Usuarios**

- Registro con verificación del correo por código, inicio y cierre de sesión.
- Reserva y cancelación de clases.
- Compra con Mercado Pago y pantallas del resultado del pago (aprobado, pendiente o rechazado).

**Administración**

- Panel con resumen general.
- Gestión de usuarios, clases (con sus inscriptos), servicios y productos, con carga de imágenes.

## Tecnologías

- React 19 con TypeScript y Vite
- React Compiler
- Tailwind CSS 4
- React Router
- React Hook Form
- React Icons
- SweetAlert2

## Requisitos

- Node.js 22.22 o superior
- pnpm 12
- El [backend](https://github.com/stefanmdev/forja-gym-backend) funcionando en local, o la API desplegada

## Instalación y ejecución

```bash
git clone https://github.com/stefanmdev/forja-gym-frontend.git
cd forja-gym-frontend
pnpm install
cp .env.example .env
pnpm dev
```

El sitio queda en `http://localhost:5173`.

| Script         | Qué hace                             |
| -------------- | ------------------------------------ |
| `pnpm dev`     | Servidor de desarrollo               |
| `pnpm build`   | Comprueba los tipos y genera `dist/` |
| `pnpm lint`    | Revisa el código con ESLint          |
| `pnpm preview` | Sirve el build localmente            |

## Configuración

| Variable       | Uso                                                       |
| -------------- | --------------------------------------------------------- |
| `VITE_API_URL` | URL de la API en desarrollo (`http://localhost:3000/api`) |

En producción no se define: el frontend llama a `/api` y Netlify reenvía esas peticiones al backend de Render (`netlify.toml`). Así la cookie de sesión es del mismo sitio. El mismo archivo redirige el resto de las rutas a `index.html` para que funcione React Router.

## Estructura

```text
src/
├── components/
│   ├── pages/        # Páginas del sitio
│   │   └── admin/    # Panel de administración
│   ├── routes/       # Protección de rutas por sesión y rol
│   ├── services/     # Componentes de cada funcionalidad: filas, tarjetas, formularios y secciones
│   └── shared/       # Layouts, menú, footer y componentes reutilizables (buscador, modal, paginación)
├── context/          # Estado global: sesión y carrito
├── helpers/          # Peticiones a la API
├── interfaces/       # Tipos de TypeScript
├── routes/           # Rutas públicas, protegidas y de administración
├── utils/            # Datos fijos, validaciones y formato
└── App.tsx           # Estructura general: contexto, router y layouts
```

## Rutas

| Acceso         | Rutas                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------- |
| Públicas       | `/`, `/tienda`, `/carrito`, `/planes/:slug`, `/login`, `/registro`, `/contacto`, `/nosotros` |
| Con sesión     | `/reservas`, `/pago/aprobado`, `/pago/pendiente`, `/pago/rechazado`                          |
| Administración | `/admin`, `/admin/usuarios`, `/admin/clases`, `/admin/servicios`, `/admin/productos`         |

Cualquier otra ruta muestra la página 404.

## Integrantes

Grupo 1 · RollingCode School

- Stefan Dios (Scrum Master)
- Samuel Gallardo
- Agustín Beltrán
- Naza Villafañez
- Flor Molina
