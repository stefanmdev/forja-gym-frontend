import type { Plan } from "../interfaces/usuarios";

// Los planes son fijos en el código (decisión del grupo): no hay CRUD de planes.
// El slug coincide con el valor del enum PLANES del backend.
export interface InfoPlan {
  slug: Exclude<Plan, "sin-plan">;
  nombre: string;
  resumen: string;
  // ⏳ Precio de ejemplo: el grupo tiene que definir los valores reales
  precio: number;
  incluye: string[];
  idealPara: string;
  destacado: boolean;
}

export const PLANES_INFO: InfoPlan[] = [
  {
    slug: "solo-musculacion",
    nombre: "Solo musculación",
    resumen: "Para entrenar a tu ritmo en la sala.",
    precio: 28000,
    incluye: ["Acceso a la sala de musculación", "Rutina inicial con un profe", "Horario libre"],
    idealPara: "Quienes quieren ganar fuerza con su propia rutina, en el horario que les quede cómodo.",
    destacado: false,
  },
  {
    slug: "full",
    nombre: "Plan Full",
    resumen: "Musculación y todas las clases.",
    precio: 42000,
    incluye: [
      "Sala de musculación sin límite de horario",
      "Todas las clases grupales",
      "Reserva online de turnos",
      "Seguimiento con un profe",
    ],
    idealPara:
      "Quienes quieren combinar fuerza en la sala con clases grupales durante toda la semana, en un solo plan.",
    destacado: true,
  },
  {
    slug: "solo-clases",
    nombre: "Solo clases",
    resumen: "Para los que entrenan en grupo.",
    precio: 32000,
    incluye: ["Acceso a todas las clases grupales", "Reserva online de turnos", "Funcional, spinning, yoga y más"],
    idealPara: "Quienes disfrutan entrenar acompañados y prefieren una agenda de clases guiadas.",
    destacado: false,
  },
];

// Nombres para mostrar de cada valor del enum (incluye "sin-plan")
export const NOMBRES_PLAN: Record<Plan, string> = {
  "sin-plan": "Sin plan",
  "solo-musculacion": "Solo musculación",
  "solo-clases": "Solo clases",
  full: "Plan Full",
};

export const OPCIONES_PLAN = Object.entries(NOMBRES_PLAN) as [Plan, string][];

export const buscarPlan = (slug?: string) => PLANES_INFO.find((plan) => plan.slug === slug);

// Un plan está activo solo si planVigenteHasta es una fecha futura
export const planActivo = (planVigenteHasta: string | null) =>
  planVigenteHasta !== null && new Date(planVigenteHasta).getTime() > Date.now();
