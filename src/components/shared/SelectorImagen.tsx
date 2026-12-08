import { useEffect, useState, type ChangeEvent } from "react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { claseCampo } from "../../utils/estilos";
import { TIPOS_IMAGEN } from "../../utils/imagenes";
import { Campo } from "./Campos";
import Imagen from "./FotoPlaceholder";

interface SelectorImagenProps {
  // register("imagen", { validate: validarImagen }) del formulario
  registro: UseFormRegisterReturn;
  error?: FieldError;
  // URL guardada (al editar). "" o sin valor: todavía no tiene imagen
  imagenActual?: string;
}

// Campo para elegir la imagen (JPG, PNG o WebP de hasta 2 MB), con vista previa.
// Es opcional: al crear sin archivo queda sin imagen, y al editar sin archivo se conserva la actual.
const SelectorImagen = ({ registro, error, imagenActual = "" }: SelectorImagenProps) => {
  // URL temporal del archivo elegido, para mostrarlo antes de subirlo
  const [vistaPrevia, setVistaPrevia] = useState("");

  // Libera la URL temporal cuando se elige otro archivo o se cierra el formulario
  useEffect(() => {
    return () => {
      if (vistaPrevia) URL.revokeObjectURL(vistaPrevia);
    };
  }, [vistaPrevia]);

  const cambiarArchivo = (evento: ChangeEvent<HTMLInputElement>) => {
    registro.onChange(evento);
    const archivo = evento.target.files?.[0];
    setVistaPrevia(archivo ? URL.createObjectURL(archivo) : "");
  };

  const imagenMostrada = vistaPrevia || imagenActual;
  const ayuda = imagenActual
    ? "JPG, PNG o WebP de hasta 2 MB. Si no elegís otra, se conserva la actual."
    : "JPG, PNG o WebP de hasta 2 MB. Sin imagen, se muestra un recuadro de reemplazo.";

  return (
    <Campo id="imagen" etiqueta="Imagen" error={error} ayuda={ayuda}>
      <div className="flex items-center gap-3">
        <Imagen key={imagenMostrada} src={imagenMostrada} alt="Vista previa" className="size-11 shrink-0 rounded-lg" textoAlternativo="" />
        <input
          id="imagen"
          type="file"
          accept={TIPOS_IMAGEN.join(",")}
          className={`${claseCampo(error)} file:mr-3 file:rounded-md file:border-0 file:bg-superficie-2 file:px-3 file:py-1 file:text-white`}
          {...registro}
          onChange={cambiarArchivo}
        />
      </div>
    </Campo>
  );
};

export default SelectorImagen;
