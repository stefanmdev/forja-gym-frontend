// Funciones de formato reutilizables (precios y fechas en formato argentino)

export const formatearPrecio = (valor: number) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(valor);

// Convierte una fecha local a "AAAA-MM-DD", el formato que usan las clases
export const aFechaISO = (fecha: Date) => {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
};

export const fechaHoy = () => aFechaISO(new Date());

export const sumarDias = (fechaISO: string, dias: number) => {
  const fecha = desdeFechaISO(fechaISO);
  fecha.setDate(fecha.getDate() + dias);
  return aFechaISO(fecha);
};

// "2026-12-24" -> Date local (sin problemas de zona horaria)
export const desdeFechaISO = (fechaISO: string) => {
  const [anio, mes, dia] = fechaISO.split("-").map(Number);
  return new Date(anio, mes - 1, dia);
};

// "2026-12-24" -> "Jue 24/12"
export const formatearFechaCorta = (fechaISO: string) => {
  const fecha = desdeFechaISO(fechaISO);
  const diaSemana = fecha.toLocaleDateString("es-AR", { weekday: "short" }).replace(".", "");
  const diaMes = fecha.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit" });
  return `${diaSemana.charAt(0).toUpperCase()}${diaSemana.slice(1)} ${diaMes}`;
};

// Date -> "Sábado 5 de diciembre"
export const formatearFechaLarga = (fecha: Date) => {
  const texto = fecha.toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

// Una clase empezó si su fecha y horario ya pasaron (hora de Argentina, -03:00),
// igual que claseYaEmpezo() de src/utils/fechaClase.js en el backend
export const claseYaEmpezo = (fecha: string, horario: string) =>
  new Date(`${fecha}T${horario}:00-03:00`).getTime() <= Date.now();

// "Lucía", "Pérez" -> "LP"
export const obtenerIniciales = (nombre: string, apellido = "") =>
  `${nombre.charAt(0)}${apellido.charAt(0)}`.toUpperCase();

// Las fechas de vencimiento del plan se guardan como el final del día en Argentina.
// Se muestran siempre con esa zona horaria, para que no cambie el día según el navegador.
const ZONA_ARGENTINA = "America/Argentina/Buenos_Aires";

// "2026-12-31T02:59:59.000Z" -> "2026-12-31" (valor de un <input type="date">)
export const aFechaISOArgentina = (fecha: string) => new Date(fecha).toLocaleDateString("en-CA", { timeZone: ZONA_ARGENTINA });

// "2026-12-31T02:59:59.000Z" -> "31/12/2026"
export const formatearFechaArgentina = (fecha: string) => new Date(fecha).toLocaleDateString("es-AR", { timeZone: ZONA_ARGENTINA });
