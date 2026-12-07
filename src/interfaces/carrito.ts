// El carrito vive en localStorage y funciona sin iniciar sesión (decisión del grupo).
// El precio se guarda solo para mostrarlo: al crear el pedido, el backend lo recalcula.
export interface ItemCarrito {
  _id: string;
  nombre: string;
  precio: number;
  imagen: string;
  stock: number;
  cantidad: number;
}
