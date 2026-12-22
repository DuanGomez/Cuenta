import type { Estado, Factura, LineaFactura, TarifaIva } from './tipos';

const DIA = 86400000;

export interface Totales {
  subtotal: number;
  ivaPorTarifa: Record<TarifaIva, number>;
  iva: number;
  total: number;
}

/** Redondeo a pesos enteros (en Colombia no se usan centavos en la práctica). */
const pesos = (n: number) => Math.round(n);

export function totales(lineas: LineaFactura[]): Totales {
  const ivaPorTarifa: Record<TarifaIva, number> = { 0: 0, 5: 0, 19: 0 };
  let subtotal = 0;
  for (const l of lineas) {
    const base = l.precio * l.cantidad;
    subtotal += base;
    ivaPorTarifa[l.iva] += (base * l.iva) / 100;
  }
  for (const k of [0, 5, 19] as const) ivaPorTarifa[k] = pesos(ivaPorTarifa[k]);
  const iva = ivaPorTarifa[5] + ivaPorTarifa[19];
  return { subtotal: pesos(subtotal), ivaPorTarifa, iva, total: pesos(subtotal) + iva };
}

export function vencimiento(f: Pick<Factura, 'emitida' | 'plazo'>): Date {
  return new Date(new Date(f.emitida).getTime() + f.plazo * DIA);
}

export function estado(f: Factura, ahora = Date.now()): Estado {
  if (f.pagada) return 'pagada';
  if (!f.enviada) return 'borrador';
  // Vence al terminar el día del vencimiento.
  return vencimiento(f).getTime() + DIA < ahora ? 'vencida' : 'enviada';
}

const formato = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
export const plata = (n: number) => formato.format(n).replace(/\s/g, '');

const fechaCorta = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', timeZone: 'America/Bogota' });
const fechaLarga = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Bogota' });
export const dia = (iso: string | Date) => fechaCorta.format(new Date(iso)).replace('.', '');
export const diaLargo = (iso: string | Date) => fechaLarga.format(new Date(iso));

export const ETIQUETA_ESTADO: Record<Estado, string> = {
  borrador: 'Borrador',
  enviada: 'Enviada',
  vencida: 'Vencida',
  pagada: 'Pagada',
};
