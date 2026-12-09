// Producto del carrito tal como lo devuelve /api/carrito. El carrito se guarda en MongoDB
// (con sesión o como invitado) y el precio y el stock son los actuales de la base:
// se usan solo para mostrarlos, porque al crear el pedido el backend los vuelve a leer.
export interface ItemCarrito {
  _id: string;
  nombre: string;
  precio: number;
  imagen: string;
  stock: number;
  cantidad: number;
}
