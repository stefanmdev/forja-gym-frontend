import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import { LuPencil, LuPlus, LuSearch, LuStar, LuTrash2 } from "react-icons/lu";
import { obtenerMensajeError } from "../../../helpers/api";
import { borrarProducto, editarProducto, listarProductos } from "../../../helpers/queriesProductos";
import { CATEGORIAS_PRODUCTO, type CategoriaProducto, type ListadoProductos, type Producto } from "../../../interfaces/productos";
import { alertaError, avisoBreve, confirmarAccion } from "../../../utils/alertas";
import { formatearPrecio } from "../../../utils/formateador";
import { Cargando, MensajeError, SinResultados } from "../../shared/Estados";
import Imagen from "../../shared/FotoPlaceholder";
import Interruptor from "../../shared/Interruptor";
import Modal from "../../shared/Modal";
import Paginacion from "../../shared/Paginacion";
import FormularioProducto from "./FormularioProducto";

const PRODUCTOS_POR_PAGINA = 10;

const AdminProductos = () => {
  const [parametros, setParametros] = useSearchParams();
  const [listado, setListado] = useState<ListadoProductos | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [textoBuscador, setTextoBuscador] = useState("");
  const [termino, setTermino] = useState("");
  const [categoria, setCategoria] = useState<CategoriaProducto | "">("");

  const [estado, setEstado] = useState<"" | "true" | "false">("");
  const [pagina, setPagina] = useState(1);
  const [recarga, setRecarga] = useState(0);
  const [edicion, setEdicion] = useState<Producto | "nuevo" | null>(parametros.get("nuevo") === "1" ? "nuevo" : null);
  const [cambiandoId, setCambiandoId] = useState("");

  // Cierra el modal y quita ?nuevo=1 de la URL: si no, al recargar la página se vuelve a abrir
  const cerrarModal = () => {
    setEdicion(null);
    if (parametros.has("nuevo")) setParametros({}, { replace: true });
  };

  useEffect(() => {
    let vigente = true;
    const cargarProductos = async () => {
      const respuesta = await listarProductos({
        termino,
        categoria,
        activo: estado === "" ? undefined : estado === "true",
        pagina,
        limite: PRODUCTOS_POR_PAGINA,
      });
      if (!vigente) return;
      if (respuesta?.ok) {
        const datos: ListadoProductos = await respuesta.json();
        setListado(datos);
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
  }, [termino, categoria, estado, pagina, recarga]);

  const recargar = () => {
    setCargando(true);
    setRecarga((valor) => valor + 1);
  };

  const aplicarFiltro = (aplicar: () => void) => {
    setCargando(true);
    aplicar();
    setPagina(1);
  };

  const buscar = (evento: FormEvent) => {
    evento.preventDefault();
    if (textoBuscador.trim() === termino && pagina === 1) return;
    aplicarFiltro(() => setTermino(textoBuscador.trim()));
  };

  const cambiarActivo = async (producto: Producto) => {
    setCambiandoId(producto._id);
    const { nombre, descripcion, precio, stock, categoria: categoriaProducto, destacado, activo } = producto;
    let respuesta: Response | undefined;
    try {
      respuesta = await editarProducto(producto._id, {
        nombre,
        descripcion,
        precio,
        stock,
        categoria: categoriaProducto,
        destacado,
        activo: !activo,
      });
    } finally {
      setCambiandoId("");
    }
    if (respuesta?.ok) {
      avisoBreve(activo ? `"${nombre}" quedó oculto` : `"${nombre}" quedó activo`);
      if (estado !== "" && listado?.productos.length === 1 && pagina > 1) {
        setCargando(true);
        setPagina(pagina - 1);
        return;
      }
      recargar();
      return;
    }
    alertaError("No se pudo cambiar el estado", await obtenerMensajeError(respuesta, "Probá de nuevo"));
  };

  const borrar = async (producto: Producto) => {
    const confirmado = await confirmarAccion(
      "¿Eliminar el producto?",
      `"${producto.nombre}" se va a borrar de la tienda. Si solo querés esconderlo, marcalo como oculto.`,
      "Sí, eliminar",
    );
    if (!confirmado) return;
    const respuesta = await borrarProducto(producto._id);
    if (respuesta?.ok) {
      avisoBreve("Producto eliminado");
      if (listado?.productos.length === 1 && pagina > 1) {
        setCargando(true);
        setPagina(pagina - 1);
      } else {
        recargar();
      }
      return;
    }
    alertaError("No se pudo eliminar", await obtenerMensajeError(respuesta, "Probá de nuevo"));
  };

  return (
    <div>
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col gap-3 md:flex-row">
          <form onSubmit={buscar} role="search" className="flex gap-2">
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
          <select
            aria-label="Filtrar por estado"
            className="campo md:w-44"
            value={estado}
            onChange={(evento) => {
              const valor = evento.target.value;
              aplicarFiltro(() => setEstado(valor === "true" || valor === "false" ? valor : ""));
            }}
          >
            <option value="">Todos los estados</option>
            <option value="true">Activos</option>
            <option value="false">Ocultos</option>
          </select>
          <select
            aria-label="Filtrar por categoría"
            className="campo md:w-48"
            value={categoria}
            onChange={(evento) => {
              const valor = evento.target.value;
              const nuevaCategoria = CATEGORIAS_PRODUCTO.find((item) => item === valor) ?? "";
              aplicarFiltro(() => setCategoria(nuevaCategoria));
            }}
          >
            <option value="">Todas las categorías</option>
            {CATEGORIAS_PRODUCTO.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <button type="button" onClick={() => setEdicion("nuevo")} className="btn-primario">
          <LuPlus aria-hidden="true" /> Nuevo producto
        </button>
      </div>

      <div className="mt-6">
        {cargando ? (
          <Cargando texto="Cargando productos..." />
        ) : error ? (
          <MensajeError mensaje={error} alReintentar={recargar} />
        ) : !listado || listado.productos.length === 0 ? (
          <SinResultados titulo="No hay productos con esos filtros" />
        ) : (
          <div className="tarjeta overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm whitespace-nowrap">
                <thead className="border-b border-borde text-xs tracking-wider text-texto-suave uppercase">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Producto</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Categoría</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Precio</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Stock</th>
                    <th scope="col" className="px-4 py-3 font-semibold">En la tienda</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borde">
                  {listado.productos.map((producto) => (
                    <tr key={producto._id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Imagen src={producto.imagen} alt="" className="size-11 shrink-0 rounded-lg" textoAlternativo="" />
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 font-semibold text-white">
                              {producto.nombre}
                              {producto.destacado && <LuStar className="text-lima" role="img" aria-label="Destacado" />}
                            </p>
                            <p className="max-w-64 truncate text-xs text-texto-suave">{producto.descripcion}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-zinc-300">{producto.categoria}</td>
                      <td className="px-4 py-3 font-semibold text-white">{formatearPrecio(producto.precio)}</td>
                      <td className={`px-4 py-3 ${producto.stock === 0 ? "font-semibold text-red-400" : "text-zinc-300"}`}>{producto.stock}</td>
                      <td className="px-4 py-3">
                        <Interruptor
                          etiqueta={producto.activo ? "Activo" : "Oculto"}
                          checked={producto.activo}
                          aria-label={`Mostrar ${producto.nombre} en la tienda`}
                          disabled={cambiandoId === producto._id}
                          onChange={() => cambiarActivo(producto)}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button type="button" className="btn-icono" onClick={() => setEdicion(producto)} aria-label={`Editar ${producto.nombre}`}>
                            <LuPencil aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="btn-icono border-red-500/40 text-red-400 hover:border-red-500 hover:text-red-300"
                            onClick={() => borrar(producto)}
                            aria-label={`Eliminar ${producto.nombre}`}
                          >
                            <LuTrash2 aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-borde px-4 py-3">
              <p className="text-sm text-texto-suave">{listado.cantidadProductos} productos</p>
              <Paginacion
                paginaActual={listado.paginaActual}
                totalPaginas={listado.totalPaginas}
                alCambiarPagina={(nueva) => {
                  setCargando(true);
                  setPagina(nueva);
                }}
              />
            </div>
          </div>
        )}
      </div>

      {edicion && (
        <Modal titulo={edicion === "nuevo" ? "Nuevo producto" : "Editar producto"} alCerrar={cerrarModal}>
          <FormularioProducto
            producto={edicion === "nuevo" ? undefined : edicion}
            alGuardar={() => {
              cerrarModal();
              recargar();
            }}
            alCancelar={cerrarModal}
          />
        </Modal>
      )}
    </div>
  );
};

export default AdminProductos;
