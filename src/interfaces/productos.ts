// Valores de CATEGORIAS_PRODUCTO en src/models/producto.js (backend, rama dev)
export const CATEGORIAS_PRODUCTO = ["Suplementos", "Equipamiento", "Accesorios"] as const;

export type CategoriaProducto = (typeof CATEGORIAS_PRODUCTO)[number];

// Modelo real: src/models/producto.js
export interface Producto {
  _id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  categoria: CategoriaProducto;
  // URL de Cloudinary, o "" si no tiene imagen (se muestra el recuadro de reemplazo)
  imagen: string;
  destacado: boolean;
  // true = se muestra en la tienda ("Activo"); false = "Oculto"
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Respuesta real de GET /api/productos
export interface ListadoProductos {
  productos: Producto[];
  cantidadProductos: number;
  paginaActual: number;
  totalPaginas: number;
}

// Datos del formulario. La imagen es un archivo opcional (input type="file"):
// al crear sin archivo queda "", y al editar sin archivo el backend conserva la actual.
export type ProductoFormData = Omit<Producto, "_id" | "imagen" | "createdAt" | "updatedAt"> & {
  imagen?: FileList;
};
