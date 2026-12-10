// Modelo real: src/models/clase.js (backend, rama dev).
// La API devuelve cantidadInscriptos y oculta la lista de inscriptos.
export interface Clase {
  _id: string;
  // populate("servicio", "nombre")
  servicio: { _id: string; nombre: string };
  profesor: string;
  // "AAAA-MM-DD" y "HH:mm": los valores de <input type="date"> y <input type="time">
  fecha: string;
  horario: string;
  cupoMaximo: number;
  cantidadInscriptos: number;
  createdAt?: string;
  updatedAt?: string;
}

// Respuesta real de GET /api/clases
export interface ListadoClases {
  clases: Clase[];
  cantidadClases: number;
  paginaActual: number;
  totalPaginas: number;
}

// Lo que se envía a POST y PUT /api/clases (servicio es el _id del servicio)
export interface ClaseFormData {
  servicio: string;
  profesor: string;
  fecha: string;
  horario: string;
  cupoMaximo: number;
}

// Respuesta real de GET /api/clases/:id/inscriptos (solo admin): datos de contacto de cada inscripto
export interface Inscripto {
  _id: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
}
