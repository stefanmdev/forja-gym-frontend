// Modelo real: src/models/servicio.js (backend, rama dev)
export interface Servicio {
  _id: string;
  nombre: string;
  descripcion: string;
  imagen: string;
  visibleEnHome: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Respuesta real de GET /api/servicios
export interface ListadoServicios {
  servicios: Servicio[];
  cantidadServicios: number;
  paginaActual: number;
  totalPaginas: number;
}

export type ServicioFormData = Omit<Servicio, "_id" | "createdAt" | "updatedAt">;
