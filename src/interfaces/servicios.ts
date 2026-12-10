// Modelo real: src/models/servicio.js (backend, rama dev)
export interface Servicio {
  _id: string;
  nombre: string;
  descripcion: string;
  // URL de Cloudinary, o "" si no tiene imagen (se muestra el recuadro de reemplazo)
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

// Datos del formulario. La imagen es un archivo opcional (input type="file"):
// al crear sin archivo queda "", y al editar sin archivo el backend conserva la actual.
export type ServicioFormData = Omit<Servicio, "_id" | "imagen" | "createdAt" | "updatedAt"> & {
  imagen?: FileList;
};
