// URL base de la API. En desarrollo: http://localhost:3000/api (archivo .env).
// En producción (Netlify) conviene "/api", para que el proxy deje la cookie en el mismo sitio.
export const URL_API = import.meta.env.VITE_API_URL || "/api";

// Error de express-validator: el backend responde 400 con un array de estos objetos
interface ErrorValidacion {
  msg: string;
  path?: string;
}

// Lee el mensaje de error de cualquier respuesta del backend:
// - 400 de validación: [{ msg, path, ... }]
// - el resto: { mensaje }
export const obtenerMensajeError = async (respuesta: Response | undefined, mensajePorDefecto: string) => {
  if (!respuesta) {
    return "No se pudo conectar con el servidor. Revisá que el backend esté funcionando.";
  }
  try {
    const datos = await respuesta.json();
    if (Array.isArray(datos)) {
      return (datos as ErrorValidacion[]).map((error) => error.msg).join(". ");
    }
    return datos.mensaje ?? mensajePorDefecto;
  } catch {
    return mensajePorDefecto;
  }
};

// Devuelve los errores por campo de un 400 de express-validator, para mostrarlos
// debajo de cada input con setError de react-hook-form. Si no es un 400, devuelve [].
export const leerErroresDeCampos = async (respuesta: Response | undefined): Promise<ErrorValidacion[]> => {
  if (respuesta?.status !== 400) return [];
  try {
    // clone(): el cuerpo se puede leer una sola vez, y después lo lee obtenerMensajeError
    const datos = await respuesta.clone().json();
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
};

// Arma la query string sin los parámetros vacíos: { pagina: 2, termino: "" } -> "?pagina=2"
export const armarQuery = (parametros: Record<string, string | number | boolean | undefined>) => {
  const query = new URLSearchParams();
  Object.entries(parametros).forEach(([clave, valor]) => {
    if (valor !== undefined && valor !== "") {
      query.set(clave, String(valor));
    }
  });
  const texto = query.toString();
  return texto ? `?${texto}` : "";
};
