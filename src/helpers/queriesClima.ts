import { UBICACION_CLIMA } from "../utils/datosGimnasio";

// Clima actual con Open-Meteo: es gratuita, no necesita clave y permite llamarla
// desde el navegador (CORS). Documentación: https://open-meteo.com/en/docs
export const obtenerClimaActual = async () => {
  try {
    const { latitud, longitud } = UBICACION_CLIMA;
    const url =
      "https://api.open-meteo.com/v1/forecast" +
      `?latitude=${latitud}&longitude=${longitud}` +
      "&current=temperature_2m,weather_code,is_day&timezone=auto";
    return await fetch(url);
  } catch (error) {
    console.error(error);
  }
};

// Respuesta de Open-Meteo (solo los campos que se usan)
export interface RespuestaClima {
  current: {
    temperature_2m: number;
    weather_code: number;
    is_day: number;
  };
}

// Códigos WMO que usa Open-Meteo, agrupados en descripciones simples
export const describirClima = (codigo: number) => {
  if (codigo === 0) return "Despejado";
  if (codigo <= 2) return "Parcialmente nublado";
  if (codigo === 3) return "Nublado";
  if (codigo <= 48) return "Niebla";
  if (codigo <= 67) return "Lluvia";
  if (codigo <= 77) return "Nieve";
  if (codigo <= 82) return "Chaparrones";
  return "Tormenta";
};
