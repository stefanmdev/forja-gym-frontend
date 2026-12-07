import { createContext, useContext } from "react";
import type { ItemCarrito } from "../interfaces/carrito";
import type { Producto } from "../interfaces/productos";
import type { Usuario } from "../interfaces/usuarios";

export interface AppContextType {
  // Sesión: el usuario sale de GET /api/auth/perfil (la cookie httpOnly no se puede leer desde JS)
  usuario: Usuario | null;
  setUsuario: React.Dispatch<React.SetStateAction<Usuario | null>>;
  // true mientras se consulta el perfil al cargar la app (evita redirigir al login con F5)
  verificandoSesion: boolean;

  // Carrito guardado en localStorage: funciona sin iniciar sesión
  carrito: ItemCarrito[];
  cantidadCarrito: number;
  agregarAlCarrito: (producto: Producto) => void;
  cambiarCantidad: (id: string, cantidad: number) => void;
  quitarDelCarrito: (id: string) => void;
  vaciarCarrito: () => void;
  // Recibe una función que calcula el carrito nuevo a partir del actual
  actualizarCarrito: (calcular: (actual: ItemCarrito[]) => ItemCarrito[]) => void;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext debe usarse dentro de AppProvider");
  }
  return context;
}
