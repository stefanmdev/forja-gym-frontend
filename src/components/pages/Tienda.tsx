import { useEffect, useState, type FormEvent } from "react";
import { LuSearch } from "react-icons/lu";
import { obtenerMensajeError } from "../../helpers/api";
import { listarCatalogo } from "../../helpers/queriesCatalogo";
import { CATEGORIAS_PRODUCTO, type CategoriaProducto, type ListadoProductos } from "../../interfaces/productos";
import { Cargando, MensajeError, SinResultados } from "../shared/Estados";
import EncabezadoSeccion from "../shared/EncabezadoSeccion";
import Paginacion from "../shared/Paginacion";
import CardProducto from "../services/CardProducto";

const PRODUCTOS_POR_PAGINA = 12;

const Tienda = () => {
  const [listado, setListado] = useState<ListadoProductos | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [textoBuscador, setTextoBuscador] = useState("");
  const [termino, setTermino] = useState("");
  const [categoria, setCategoria] = useState<CategoriaProducto | "">("");
  const [orden, setOrden] = useState<"" | "precio_asc" | "precio_desc" | "destacados">("destacados");
  const [pagina, setPagina] = useState(1);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let vigente = true;
    const cargarCatalogo = async () => {
      try {
        const respuesta = await listarCatalogo({
          termino,
          categoria: categoria || undefined,
          orden: orden || undefined,
          pagina,
          limite: PRODUCTOS_POR_PAGINA,
        });
        if (!vigente) return;
        if (!respuesta?.ok) {
          setError(await obtenerMensajeError(respuesta, "No se pudieron cargar los productos"));
          return;
        }
        setListado((await respuesta.json()) as ListadoProductos);
        setError("");
      } catch (errorCarga) {
        console.error(errorCarga);
        if (vigente) setError("No se pudieron cargar los productos. Intentá nuevamente.");
      } finally {
        if (vigente) setCargando(false);
      }
    };
    void cargarCatalogo();
    return () => {
      vigente = false;
    };
  }, [termino, categoria, orden, pagina, recarga]);

  const buscar = (evento: FormEvent) => {
    evento.preventDefault();
    const limpio = textoBuscador.trim();
    if (limpio === termino && pagina === 1) return;
    setCargando(true);
    setTermino(limpio);
    setPagina(1);
  };

  const reintentar = () => {
    setCargando(true);
    setError("");
    setRecarga((valor) => valor + 1);
  };

  const cambiarCategoria = (valor: string) => {
    const nuevaCategoria = CATEGORIAS_PRODUCTO.find((item) => item === valor) ?? "";
    if (nuevaCategoria === categoria && pagina === 1) return;
    setCargando(true);
    setCategoria(nuevaCategoria);
    setPagina(1);
  };

  const cambiarOrden = (valor: string) => {
    if (valor !== "" && valor !== "precio_asc" && valor !== "precio_desc" && valor !== "destacados") return;
    if (valor === orden && pagina === 1) return;
    setCargando(true);
    setOrden(valor);
    setPagina(1);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <EncabezadoSeccion
        etiqueta="FORJA GYM"
        titulo="Tienda"
        descripcion="Encontrá suplementos, equipamiento y accesorios para tu entrenamiento."
        nivel="h1"
      />

      <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <form onSubmit={buscar} role="search" className="flex w-full max-w-md gap-2">
          <div className="relative grow">
            <LuSearch className="absolute top-1/2 left-3 -translate-y-1/2 text-texto-suave" aria-hidden="true" />
            <input
              type="search"
              aria-label="Buscar productos"
              value={textoBuscador}
              onChange={(evento) => setTextoBuscador(evento.target.value)}
              placeholder="Buscar productos"
              className="campo pl-9"
            />
          </div>
          <button type="submit" className="btn-secundario">
            Buscar
          </button>
        </form>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm text-texto-suave">
            <span>Categoría</span>
            <select
              className="campo min-w-40"
              value={categoria}
              onChange={(evento) => cambiarCategoria(evento.target.value)}
            >
              <option value="">Todas</option>
              {CATEGORIAS_PRODUCTO.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-texto-suave">
            <span>Ordenar</span>
            <select className="campo min-w-40" value={orden} onChange={(evento) => cambiarOrden(evento.target.value)}>
              <option value="destacados">Destacados</option>
              <option value="precio_asc">Precio: menor a mayor</option>
              <option value="precio_desc">Precio: mayor a menor</option>
            </select>
          </label>
        </div>
      </div>

      <div className="mt-6">
        {cargando ? (
          <Cargando texto="Cargando productos..." />
        ) : error ? (
          <MensajeError mensaje={error} alReintentar={reintentar} />
        ) : !listado || listado.productos.length === 0 ? (
          <SinResultados titulo="No encontramos productos">
            {termino ? "Probá con otro término o categoría." : "Volvé pronto para ver las novedades."}
          </SinResultados>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {listado.productos.map((producto) => (
                <CardProducto key={producto._id} producto={producto} />
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-texto-suave">
                {listado.cantidadProductos} {listado.cantidadProductos === 1 ? "producto" : "productos"}
              </p>
              <Paginacion
                paginaActual={listado.paginaActual}
                totalPaginas={listado.totalPaginas}
                alCambiarPagina={(nueva) => {
                  setCargando(true);
                  setPagina(nueva);
                }}
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default Tienda;
