import { useEffect, useState, type ReactNode } from "react";
import { obtenerPerfil } from "../helpers/queriesAuth";
import type { Usuario } from "../interfaces/usuarios";
import { AppContext } from "./AppContext";

const AppProvider = ({ children }: { children: ReactNode }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [verificandoSesion, setVerificandoSesion] = useState(true);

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

  return (
    <AppContext.Provider value={{ usuario, setUsuario, verificandoSesion }}>
      {children}
    </AppContext.Provider>
  );
};

export default AppProvider;
