import Swal from "sweetalert2";

// Colores de SweetAlert2 con la identidad de FORJA GYM.
// Centralizarlos evita repetir el mismo objeto en cada página.
const estiloForja = {
  background: "#14171b",
  color: "#f4f4f5",
  confirmButtonColor: "#c8f135",
  cancelButtonColor: "#3f3f46",
  customClass: { confirmButton: "!text-[#0a0b0d] !font-semibold" },
};

export const alertaExito = (titulo: string, texto?: string) =>
  Swal.fire({ ...estiloForja, icon: "success", title: titulo, text: texto });

export const alertaError = (titulo: string, texto?: string) =>
  Swal.fire({ ...estiloForja, icon: "error", title: titulo, text: texto });

// Devuelve true si el usuario confirma la acción
export const confirmarAccion = async (titulo: string, texto: string, textoBoton = "Sí, continuar") => {
  const resultado = await Swal.fire({
    ...estiloForja,
    icon: "warning",
    title: titulo,
    text: texto,
    showCancelButton: true,
    confirmButtonText: textoBoton,
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#ef4444",
    customClass: {},
  });
  return resultado.isConfirmed;
};

// Aviso chico en una esquina, sin bloquear la pantalla (por ejemplo, "agregado al carrito")
export const avisoBreve = (titulo: string) =>
  Swal.fire({
    ...estiloForja,
    toast: true,
    position: "top-end",
    icon: "success",
    title: titulo,
    showConfirmButton: false,
    timer: 2200,
    timerProgressBar: true,
  });
