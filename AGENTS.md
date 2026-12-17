# AGENTS.md · forja-gym-frontend

Frontend de FORJA GYM con React 19, TypeScript, Vite, React Compiler y Tailwind CSS 4. Consume la API de `forja-gym-backend`. Proyecto académico: el código tiene que ser simple y fácil de explicar.

## Comandos

```bash
pnpm install --frozen-lockfile   # instalar sin modificar pnpm-lock.yaml
pnpm dev                         # http://localhost:5173 (necesita el backend en http://localhost:3000)
pnpm lint                        # ESLint
pnpm build                       # tsc -b + vite build
```

Un cambio está verificado cuando `pnpm lint` y `pnpm build` terminan sin errores y la pantalla se probó en el navegador contra el backend, en escritorio y a 375 px de ancho.

## Arquitectura

- `App.tsx`: estructura general (contexto, router y `LayoutPublico`). Las rutas están en `routes/`: `rutasPublicas`, `rutasProtegidas` y `rutasAdmin`, que son constantes con `<Route>`, no componentes. `ProtectorRutas` protege las que requieren sesión y, con `soloAdmin`, las de `/admin`.
- `context/`: `AppContext` y `AppProvider` con la sesión (`usuario`, de `GET /api/auth/perfil`) y el carrito (`itemsCarrito`, de `GET /api/carrito`).
- `helpers/`: una función por endpoint en `queries<Recurso>.ts`. Cada una devuelve el `Response` de `fetch` o `undefined` si no hubo conexión. Los errores se leen con `obtenerMensajeError` y `leerErroresDeCampos` de `api.ts`.
- `components/pages/` (páginas), `pages/admin/` (panel y sus formularios), `services/` (componentes de cada funcionalidad: filas, tarjetas, formularios públicos y secciones) y `shared/` (layouts y componentes reutilizables).
- Las páginas tienen el estado, las peticiones y las acciones. Los componentes que se separan de ellas reciben los datos por props y avisan con funciones `al<Acción>` (`alEditar`, `alBorrar`). Los formularios y los componentes con datos que nadie más usa (como `ListaInscriptos`) hacen su propia petición.
- `interfaces/`: tipos que reflejan las respuestas del backend.
- `utils/`: datos fijos, validaciones, formato y alertas de SweetAlert2.

## Convenciones

- Componentes funcionales en archivos `.tsx` con PascalCase. Nombres y textos en español.
- React Router se importa desde `react-router`, no desde `react-router-dom`.
- Formularios con React Hook Form. Los errores 400 del backend se muestran debajo de cada campo con `setError`.
- Un componente se separa cuando tiene una responsabilidad propia o se repite, no por cantidad de líneas. Los listados usan `Buscador`, `BotonesAccion`, `Paginacion` y `Estados` de `shared/`.
- Estilos con clases de Tailwind. Las clases repetidas van en `index.css` (`@layer components`).
- React Compiler está activo: no hace falta agregar `useMemo`, `useCallback` ni `memo` por rendimiento.
- Las peticiones van con `credentials: "include"` cuando necesitan la sesión o el carrito.
- Íconos de `react-icons`. Sin bibliotecas de componentes ni dependencias nuevas sin acuerdo del equipo.
- Sin `console.log` de depuración. Solo `console.error` en los `catch`.

## Seguridad

- No usar `localStorage` ni `sessionStorage`: la sesión es una cookie `httpOnly` y el carrito vive en la base.
- Nunca guardar ni mostrar tokens, contraseñas o códigos de verificación. El frontend no lee la cookie.
- Los precios y permisos los decide el backend. Ocultar un botón en la interfaz no reemplaza la validación del servidor.
- `.env` no se commitea. La única variable es `VITE_API_URL`, que no es secreta y se usa solo en desarrollo.
- En producción, `/api/*` pasa por el proxy de `netlify.toml`: no cambiar la URL de la API por la de Render en el código.
