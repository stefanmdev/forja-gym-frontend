// Página inicial: se reemplaza en la rama de su funcionalidad.
// Recibe el estado desde la ruta: /pago/aprobado, /pago/pendiente o /pago/rechazado.
interface ResultadoPagoProps {
  estado: "aprobado" | "pendiente" | "rechazado";
}

const ResultadoPago = ({ estado }: ResultadoPagoProps) => (
  <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
    <h1 className="text-4xl text-white">Pago {estado}</h1>
  </section>
);

export default ResultadoPago;
