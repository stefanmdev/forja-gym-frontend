import { useCallback, useEffect, useState, type ReactNode } from "react";
import { obtenerPerfil } from "../helpers/queriesAuth";
import { obtenerCarrito } from "../helpers/queriesCarrito";
import type { ItemCarrito } from "../interfaces/carrito";
import type { Usuario } from "../interfaces/usuarios";
import { AppContext } from "./AppContext";

const AppProvider = ({ children }: { children: ReactNode }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [verificandoSesion, setVerificandoSesion] = useState(true);
  const [itemsCarrito, setItemsCarrito] = useState<ItemCarrito[]>([]);
  const [cargandoCarrito, setCargandoCarrito] = useState(true);
  const [recargaCarrito, setRecargaCarrito] = useState(0);
  const idUsuario = usuario?._id;

  // Al cargar la app se recupera la sesión con la cookie (GET /api/auth/perfil)
  useEffect(() => {
    const recuperarSesion = async () => {
      const respuesta = await obtenerPerfil();
      if (respuesta?.ok) {
        // El backend responde { usuario }
        const datos = await respuesta.json();
        setUsuario(datos.usuario);
      }
      setVerificandoSesion(false);
    };
    recuperarSesion();
  }, []);

  // El carrito se pide cuando ya se sabe si hay sesión, y de nuevo cuando cambia el usuario:
  // al iniciar sesión el backend une el carrito del invitado con el del usuario, y al cerrarla
  // queda el carrito del invitado (vacío).
  useEffect(() => {
    if (verificandoSesion) return;
    let vigente = true;
    const cargarCarrito = async () => {
      const respuesta = await obtenerCarrito();
      if (!vigente) return;
      if (respuesta?.ok) {
        const datos: { items: ItemCarrito[] } = await respuesta.json();
        if (vigente) setItemsCarrito(datos.items);
      }
      if (vigente) setCargandoCarrito(false);
    };
    cargarCarrito();
    return () => {
      vigente = false;
    };
  }, [idUsuario, verificandoSesion, recargaCarrito]);

  // useCallback: la función no cambia entre renderizados y se puede usar en los efectos
  const recargarCarrito = useCallback(() => setRecargaCarrito((valor) => valor + 1), []);

  return (
    <AppContext.Provider value={{ usuario, setUsuario, verificandoSesion, itemsCarrito, setItemsCarrito, cargandoCarrito, recargarCarrito }}>
      {children}
    </AppContext.Provider>
  );
};

export default AppProvider;
