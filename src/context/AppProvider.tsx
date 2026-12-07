import { useEffect, useState, type ReactNode } from "react";
import { obtenerPerfil } from "../helpers/queriesAuth";
import type { ItemCarrito } from "../interfaces/carrito";
import type { Producto } from "../interfaces/productos";
import type { Usuario } from "../interfaces/usuarios";
import { AppContext } from "./AppContext";

const CLAVE_CARRITO = "carritoForja";

// Lee el carrito guardado. Si el JSON está dañado, empieza vacío.
const leerCarritoGuardado = (): ItemCarrito[] => {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_CARRITO) ?? "[]");
    return Array.isArray(guardado) ? guardado : [];
  } catch {
    return [];
  }
};

const AppProvider = ({ children }: { children: ReactNode }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [verificandoSesion, setVerificandoSesion] = useState(true);
  // La función inicial se ejecuta una sola vez, al montar el componente
  const [carrito, setCarrito] = useState<ItemCarrito[]>(leerCarritoGuardado);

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

  // Cada vez que cambia el carrito, se guarda en localStorage
  useEffect(() => {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  }, [carrito]);

  const agregarAlCarrito = (producto: Producto) => {
    setCarrito((actual) => {
      const existente = actual.find((item) => item._id === producto._id);
      if (existente) {
        // Nunca más unidades que el stock disponible
        return actual.map((item) =>
          item._id === producto._id
            ? { ...item, stock: producto.stock, cantidad: Math.min(item.cantidad + 1, producto.stock) }
            : item,
        );
      }
      return [
        ...actual,
        {
          _id: producto._id,
          nombre: producto.nombre,
          precio: producto.precio,
          imagen: producto.imagen,
          stock: producto.stock,
          cantidad: 1,
        },
      ];
    });
  };

  const cambiarCantidad = (id: string, cantidad: number) => {
    setCarrito((actual) =>
      actual.map((item) =>
        item._id === id ? { ...item, cantidad: Math.max(1, Math.min(cantidad, item.stock)) } : item,
      ),
    );
  };

  const quitarDelCarrito = (id: string) => {
    setCarrito((actual) => actual.filter((item) => item._id !== id));
  };

  const vaciarCarrito = () => setCarrito([]);

  // Reemplaza el carrito completo (por ejemplo, con los precios y el stock actualizados)
  const actualizarCarrito = (calcular: (actual: ItemCarrito[]) => ItemCarrito[]) => setCarrito(calcular);

  const cantidadCarrito = carrito.reduce((total, item) => total + item.cantidad, 0);

  return (
    <AppContext.Provider
      value={{
        usuario,
        setUsuario,
        verificandoSesion,
        carrito,
        cantidadCarrito,
        agregarAlCarrito,
        cambiarCantidad,
        quitarDelCarrito,
        vaciarCarrito,
        actualizarCarrito,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export default AppProvider;
