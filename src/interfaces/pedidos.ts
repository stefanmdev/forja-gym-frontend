// Modelo real: src/models/pedido.js (backend).
// pendiente: esperando el pago. El resto lo define el webhook al consultar la orden a Mercado Pago.
export type EstadoPedido = "pendiente" | "aprobado" | "rechazado" | "cancelado";

// Copia de los datos del producto al momento de la compra
export interface ItemPedido {
  producto: string;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
  imagen: string;
}

export interface Pedido {
  _id: string;
  usuario: string;
  items: ItemPedido[];
  total: number;
  estado: EstadoPedido;
  // true si el pago se aprobó pero no alcanzó el stock: el gimnasio revisa el pedido
  requiereRevision: boolean;
  createdAt: string;
  updatedAt: string;
}
