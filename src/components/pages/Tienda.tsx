import { useEffect, useState, type FormEvent } from "react";
import { LuSearch } from "react-icons/lu";
import { obtenerMensajeError } from "../../helpers/api";
import { listarCatalogo, type ParametrosCatalogo } from "../../helpers/queriesCatalogo";
import { CATEGORIAS_PRODUCTO, type CategoriaProducto, type ListadoProductos } from "../../interfaces/productos";
import { Cargando, MensajeError, SinResultados } from "../shared/Estados";
import EncabezadoSeccion from "../shared/EncabezadoSeccion";
import Paginacion from "../shared/Paginacion";
import BotonAgregarCarrito from "../services/BotonAgregarCarrito";
import CardProducto from "../services/CardProducto";

const PRODUCTOS_POR_PAGINA = 12;

type Orden = NonNullable<ParametrosCatalogo["orden"]>;

const OPCIONES_ORDEN: { valor: Orden; texto: string }[] = [
  { valor: "destacados", texto: "Destacados" },
  { valor: "precio_asc", texto: "Precio: menor a mayor" },
  { valor: "precio_desc", texto: "Precio: mayor a menor" },
];

// Tienda (mockup 02). La búsqueda, el filtro por categoría, el orden y la paginación los
// resuelve el backend (GET /api/catalogo): el frontend solo envía los parámetros.
const Tienda = () => {
  const [listado, setListado] = useState<ListadoProductos | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  // textoBuscador cambia con cada tecla; termino solo al enviar el buscador (una consulta por búsqueda)
  const [textoBuscador, setTextoBuscador] = useState("");
  const [termino, setTermino] = useState("");
  const [categoria, setCategoria] = useState<CategoriaProducto | "">("");
  const [orden, setOrden] = useState<Orden>("destacados");
  const [pagina, setPagina] = useState(1);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let vigente = true;
    const cargarCatalogo = async () => {
      const respuesta = await listarCatalogo({
        termino,
        categoria: categoria || undefined,
        orden,
        pagina,
        limite: PRODUCTOS_POR_PAGINA,
      });
      // Si cambió un filtro mientras llegaba la respuesta, se descarta la vieja
      if (!vigente) return;
      if (respuesta?.ok) {
        setListado(await respuesta.json());
        setError("");
      } else {
        setError(await obtenerMensajeError(respuesta, "No se pudieron cargar los productos"));
      }
      setCargando(false);
    };
    cargarCatalogo();
    return () => {
      vigente = false;
    };
  }, [termino, categoria, orden, pagina, recarga]);

  // Cada cambio de filtro vuelve a la página 1
  const buscar = (evento: FormEvent) => {
    evento.preventDefault();
    const limpio = textoBuscador.trim();
    if (limpio === termino && pagina === 1) return;
    setCargando(true);
    setTermino(limpio);
    setPagina(1);
  };

  const cambiarCategoria = (valor: string) => {
    setCargando(true);
    setCategoria(CATEGORIAS_PRODUCTO.find((item) => item === valor) ?? "");
    setPagina(1);
  };

  const cambiarOrden = (valor: string) => {
    setCargando(true);
    setOrden(OPCIONES_ORDEN.find((opcion) => opcion.valor === valor)?.valor ?? "destacados");
    setPagina(1);
  };

  const cambiarPagina = (nueva: number) => {
    setCargando(true);
    setPagina(nueva);
  };

  const reintentar = () => {
    setCargando(true);
    setError("");
    setRecarga(recarga + 1);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <EncabezadoSeccion
        nivel="h1"
        etiqueta="Tienda"
        titulo="Comprá online"
        descripcion="Pagás con Mercado Pago y lo retirás en recepción."
      />

      <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <form onSubmit={buscar} role="search" className="flex w-full gap-2 lg:max-w-md">
          <div className="relative grow">
            <LuSearch className="absolute top-1/2 left-3 -translate-y-1/2 text-texto-suave" aria-hidden="true" />
            <input
              type="search"
              aria-label="Buscar productos por nombre o categoría"
              value={textoBuscador}
              onChange={(evento) => setTextoBuscador(evento.target.value)}
              placeholder="Buscar productos"
              maxLength={100}
              className="campo pl-9"
            />
          </div>
          <button type="submit" className="btn-secundario">
            Buscar
          </button>
        </form>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {listado && !cargando && !error && (
            <p className="text-sm text-texto-suave" aria-live="polite">
              {listado.cantidadProductos} {listado.cantidadProductos === 1 ? "producto" : "productos"}
            </p>
          )}
          <select
            aria-label="Filtrar por categoría"
            className="campo sm:w-44"
            value={categoria}
            onChange={(evento) => cambiarCategoria(evento.target.value)}
          >
            <option value="">Todas las categorías</option>
            {CATEGORIAS_PRODUCTO.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select aria-label="Ordenar productos" className="campo sm:w-52" value={orden} onChange={(evento) => cambiarOrden(evento.target.value)}>
            {OPCIONES_ORDEN.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>
                Ordenar: {opcion.texto}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6">
        {cargando ? (
          <Cargando texto="Cargando productos..." />
        ) : error ? (
          <MensajeError mensaje={error} alReintentar={reintentar} />
        ) : !listado || listado.productos.length === 0 ? (
          <SinResultados titulo="No encontramos productos">
            {termino || categoria ? "Probá con otro término o categoría." : "Volvé pronto para ver las novedades."}
          </SinResultados>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {listado.productos.map((producto) => (
                <CardProducto key={producto._id} producto={producto}>
                  <BotonAgregarCarrito producto={producto} />
                </CardProducto>
              ))}
            </div>
            <div className="mt-8 flex justify-center">
              <Paginacion paginaActual={listado.paginaActual} totalPaginas={listado.totalPaginas} alCambiarPagina={cambiarPagina} />
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default Tienda;
