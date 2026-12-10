
export const TIPOS_IMAGEN = ["image/jpeg", "image/png", "image/webp"];
export const TAMANO_MAXIMO_IMAGEN = 2 * 1024 * 1024; // 2 MB

export const validarImagen = (archivos?: FileList) => {
  const archivo = archivos?.[0];
  if (!archivo) return true;
  if (!TIPOS_IMAGEN.includes(archivo.type)) return "La imagen debe ser JPG, PNG o WebP";
  if (archivo.size > TAMANO_MAXIMO_IMAGEN) return "La imagen no puede superar los 2 MB";
  return true;
};
