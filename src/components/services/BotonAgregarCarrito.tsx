import { useState } from "react";
import { LuShoppingCart } from "react-icons/lu";
import { useAppContext } from "../../context/AppContext";
import { obtenerMensajeError } from "../../helpers/api";
import { agregarAlCarrito } from "../../helpers/queriesCarrito";
import type { ItemCarrito } from "../../interfaces/carrito";
import type { Producto } from "../../interfaces/productos";
import { alertaError, avisoBreve } from "../../utils/alertas";

// Botón de las tarjetas de producto (Tienda y Home). Funciona sin iniciar sesión:
// el backend guarda el carrito del invitado y lo identifica con una cookie.
const BotonAgregarCarrito = ({ producto }: { producto: Producto }) => {
  const { itemsCarrito, setItemsCarrito } = useAppContext();
  const [agregando, setAgregando] = useState(false);

  const cantidadEnCarrito = itemsCarrito.find((item) => item._id === producto._id)?.cantidad ?? 0;
  const sinStock = producto.stock === 0;
  // El backend también lo controla (409): esto solo evita un clic que va a fallar
  const llegoAlStock = !sinStock && cantidadEnCarrito >= producto.stock;

  const agregar = async () => {
    setAgregando(true);
    const respuesta = await agregarAlCarrito(producto._id);
    setAgregando(false);
    if (respuesta?.ok) {
      const datos: { items: ItemCarrito[] } = await respuesta.json();
      setItemsCarrito(datos.items);
      avisoBreve(`Agregaste "${producto.nombre}" al carrito`);
      return;
    }
    alertaError("No pudimos agregar el producto", await obtenerMensajeError(respuesta, "Probá de nuevo"));
  };

  let texto = "Agregar al carrito";
  if (sinStock) texto = "Sin stock";
  else if (llegoAlStock) texto = "Ya tenés todo el stock";
  else if (agregando) texto = "Agregando...";

  return (
    <button type="button" onClick={agregar} disabled={sinStock || llegoAlStock || agregando} className="btn-primario w-full">
      <LuShoppingCart aria-hidden="true" /> {texto}
    </button>
  );
};

export default BotonAgregarCarrito;
