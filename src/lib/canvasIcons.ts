import type { CtaIcon } from "./types";

/** Ícones de traço (viewBox 24x24) desenhados no canvas pelos botões. */
export const CANVAS_ICONS: Record<Exclude<CtaIcon, "none">, string[]> = {
  // balão + telefone (WhatsApp genérico)
  whatsapp: [
    "M7.9 20A9 9 0 1 0 4 16.1L2 22Z",
    "M9.2 8.6c.3-.5.8-.5 1-.1l.7 1.5c.1.3 0 .6-.2.8l-.5.5c.4.9 1.2 1.7 2.1 2.1l.5-.5c.2-.2.5-.3.8-.2l1.5.7c.4.2.4.7-.1 1-.8.6-1.9.8-2.8.4-1.8-.8-3.2-2.2-4-4-.4-.9-.2-2 .4-2.8Z",
  ],
  // avião de papel (direct)
  direct: [
    "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
    "m21.854 2.147-10.94 10.939",
  ],
  arrow: ["m5 12 7-7 7 7", "M12 19V5"],
  link: [
    "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71",
    "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
  ],
  cart: [
    "M8 22a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
    "M19 22a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
    "M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12",
  ],
};

export const CHECK_PATH = "M20 6 9 17l-5-5";
