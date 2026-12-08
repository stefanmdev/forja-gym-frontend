import { useForm, type Path } from "react-hook-form";
import { leerErroresDeCampos, obtenerMensajeError } from "../../../helpers/api";
import { crearProducto, editarProducto } from "../../../helpers/queriesProductos";
import { CATEGORIAS_PRODUCTO, type Producto, type ProductoFormData } from "../../../interfaces/productos";
import { alertaError, alertaExito } from "../../../utils/alertas";
import { claseCampo } from "../../../utils/estilos";
import { validarImagen } from "../../../utils/imagenes";
import { Campo } from "../../shared/Campos";
import Interruptor from "../../shared/Interruptor";
import SelectorImagen from "../../shared/SelectorImagen";

interface FormularioProductoProps {
  producto?: Producto;
  alGuardar: () => void;
  alCancelar: () => void;
}

const CAMPOS_PRODUCTO = new Set<string>([
  "nombre",
  "descripcion",
  "precio",
  "stock",
  "categoria",
  "imagen",
  "destacado",
  "activo",
]);

const esCampoProducto = (campo: string): campo is Path<ProductoFormData> => CAMPOS_PRODUCTO.has(campo);

const FormularioProducto = ({ producto, alGuardar, alCancelar }: FormularioProductoProps) => {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProductoFormData>({
    defaultValues: producto
      ? {
          nombre: producto.nombre,
          descripcion: producto.descripcion,
          precio: producto.precio,
          stock: producto.stock,
          categoria: producto.categoria,
          destacado: producto.destacado,
          activo: producto.activo,
        }
      : { categoria: "Suplementos", stock: 0, destacado: false, activo: true },
  });

  const guardar = async (datos: ProductoFormData) => {
    const respuesta = producto ? await editarProducto(producto._id, datos) : await crearProducto(datos);
    if (respuesta?.ok) {
      alertaExito(producto ? "Producto actualizado" : "Producto creado");
      alGuardar();
      return;
    }
    const erroresBackend = await leerErroresDeCampos(respuesta);
    erroresBackend.forEach(({ path, msg }) => {
      if (path && esCampoProducto(path)) setError(path, { message: msg });
    });
    alertaError("No se pudo guardar el producto", await obtenerMensajeError(respuesta, "Revisá los datos"));
  };

  return (
    <form onSubmit={handleSubmit(guardar)} className="space-y-4" noValidate>
      <Campo id="nombre" etiqueta="Nombre" obligatorio error={errors.nombre}>
        <input
          id="nombre"
          className={claseCampo(errors.nombre)}
          {...register("nombre", {
            required: "El nombre del producto es obligatorio",
            setValueAs: (valor: string) => valor.trim(),
            minLength: { value: 2, message: "El nombre debe tener entre 2 y 80 caracteres" },
            maxLength: { value: 80, message: "El nombre debe tener entre 2 y 80 caracteres" },
          })}
        />
      </Campo>
      <Campo id="descripcion" etiqueta="Descripción" obligatorio error={errors.descripcion}>
        <textarea
          id="descripcion"
          rows={3}
          className={claseCampo(errors.descripcion)}
          {...register("descripcion", {
            required: "La descripción del producto es obligatoria",
            setValueAs: (valor: string) => valor.trim(),
            minLength: { value: 10, message: "La descripción debe tener entre 10 y 500 caracteres" },
            maxLength: { value: 500, message: "La descripción debe tener entre 10 y 500 caracteres" },
          })}
        />
      </Campo>
      <div className="grid gap-4 sm:grid-cols-3">
        <Campo id="precio" etiqueta="Precio ($)" obligatorio error={errors.precio}>
          <input
            id="precio"
            type="number"
            step="0.01"
            min="0.01"
            className={claseCampo(errors.precio)}
            {...register("precio", {
              valueAsNumber: true,
              required: "El precio es obligatorio",
              validate: (valor) => (Number.isFinite(valor) && valor > 0 && valor <= 10000000) || "Ingresá un precio mayor a 0 y hasta 10.000.000",
            })}
          />
        </Campo>
        <Campo id="stock" etiqueta="Stock" obligatorio error={errors.stock}>
          <input
            id="stock"
            type="number"
            step="1"
            min="0"
            className={claseCampo(errors.stock)}
            {...register("stock", {
              valueAsNumber: true,
              validate: (valor) => (Number.isInteger(valor) && valor >= 0) || "El stock debe ser un número entero mayor o igual a 0",
            })}
          />
        </Campo>
        <Campo id="categoria" etiqueta="Categoría" obligatorio error={errors.categoria}>
          <select id="categoria" className={claseCampo(errors.categoria)} {...register("categoria", { required: "Elegí una categoría" })}>
            {CATEGORIAS_PRODUCTO.map((categoria) => (
              <option key={categoria} value={categoria}>
                {categoria}
              </option>
            ))}
          </select>
        </Campo>
      </div>
      <SelectorImagen registro={register("imagen", { validate: validarImagen })} error={errors.imagen} imagenActual={producto?.imagen} />
      <div className="flex flex-wrap gap-6">
        <Interruptor etiqueta="Activo en la tienda" {...register("activo")} />
        <Interruptor etiqueta="Destacado en la Home" {...register("destacado")} />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={alCancelar} className="btn-secundario">
          Cancelar
        </button>
        <button type="submit" disabled={isSubmitting} className="btn-primario">
          {isSubmitting ? "Guardando..." : producto ? "Guardar cambios" : "Crear producto"}
        </button>
      </div>
    </form>
  );
};

export default FormularioProducto;
