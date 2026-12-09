import { createContext, useContext } from "react";
import type { ItemCarrito } from "../interfaces/carrito";
import type { Usuario } from "../interfaces/usuarios";

export interface AppContextType {
  // Sesión: el usuario sale de GET /api/auth/perfil (la cookie httpOnly no se puede leer desde JS)
  usuario: Usuario | null;
  setUsuario: React.Dispatch<React.SetStateAction<Usuario | null>>;
  // true mientras se consulta el perfil al cargar la app (evita redirigir al login con F5)
  verificandoSesion: boolean;
  // Carrito: se guarda en MongoDB (con sesión o como invitado) y se lee de GET /api/carrito.
  // Acá queda una copia de los items para el contador del menú y la página del carrito.
  itemsCarrito: ItemCarrito[];
  setItemsCarrito: React.Dispatch<React.SetStateAction<ItemCarrito[]>>;
  cargandoCarrito: boolean;
  // Vuelve a pedir el carrito al backend (por ejemplo, después de un error o de un pago aprobado)
  recargarCarrito: () => void;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext debe usarse dentro de AppProvider");
  }
  return context;
}
