import { useEffect, useState } from "react";
import { Link } from "react-router";
import { LuArrowRight } from "react-icons/lu";
import { obtenerMensajeError } from "../../helpers/api";
import { listarCatalogo } from "../../helpers/queriesCatalogo";
import type { ListadoProductos, Producto } from "../../interfaces/productos";
import EncabezadoSeccion from "../shared/EncabezadoSeccion";
import { Cargando, MensajeError, SinResultados } from "../shared/Estados";
import BotonAgregarCarrito from "./BotonAgregarCarrito";
import CardProducto from "./CardProducto";

// Productos destacados de la página principal (GET /api/catalogo?destacado=true).
// El catálogo público ya devuelve solo los productos activos.
const SeccionProductosDestacados = () => {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let vigente = true;
    const cargarProductos = async () => {
      const respuesta = await listarCatalogo({ destacado: true, limite: 4 });
      if (!vigente) return;
      if (respuesta?.ok) {
        const listado: ListadoProductos = await respuesta.json();
        setProductos(listado.productos);
        setError("");
      } else {
        setError(await obtenerMensajeError(respuesta, "No se pudieron cargar los productos"));
      }
      setCargando(false);
    };
    cargarProductos();
    return () => {
      vigente = false;
    };
  }, [recarga]);

  const reintentar = () => {
    setCargando(true);
    setError("");
    setRecarga(recarga + 1);
  };

  return (
    <section className="border-t border-borde bg-fondo-alt pt-20 pb-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <EncabezadoSeccion etiqueta="Tienda" titulo="Comprá online" />
          <p className="max-w-sm text-texto-suave">Pagás con Mercado Pago y lo retirás en recepción.</p>
        </div>
        <div className="mt-10">
          {cargando ? (
            <Cargando texto="Cargando productos..." />
          ) : error ? (
            <MensajeError mensaje={error} alReintentar={reintentar} />
          ) : productos.length === 0 ? (
            <SinResultados titulo="Pronto vas a ver acá nuestros productos destacados" />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {productos.map((producto) => (
                <CardProducto key={producto._id} producto={producto}>
                  <BotonAgregarCarrito producto={producto} />
                </CardProducto>
              ))}
            </div>
          )}
        </div>
        <div className="mt-10 text-center">
          <Link to="/tienda" className="btn-secundario">
            Ver toda la tienda <LuArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default SeccionProductosDestacados;
