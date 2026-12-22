// CUFE: Código Único de Factura Electrónica (Anexo técnico de factura electrónica de la DIAN).
// CUFE = SHA-384(NumFac + FecFac + HorFac + ValFac + 01 + ValImp1 + 04 + ValImp2 + 03 + ValImp3
//                + ValTot + NitOFE + NumAdq + ClTec + TipoAmbiente)
// En Cuenta se calcula igual que en la norma, pero en ambiente de pruebas (TipoAmbiente = 2):
// la factura no se envía de verdad a la DIAN.
import type { Factura, Negocio } from './tipos';
import { totales } from './calculos';

const dos = (n: number) => n.toFixed(2);

export function cadenaCufe(f: Factura, negocio: Negocio, documentoCliente: string): string {
  const t = totales(f.lineas);
  // Fecha y hora en Colombia (UTC-5).
  const local = new Date(new Date(f.emitida).getTime() - 5 * 3600000).toISOString();
  const fecha = local.slice(0, 10);
  const hora = `${local.slice(11, 19)}-05:00`;
  return [
    f.numero,
    fecha,
    hora,
    dos(t.subtotal),
    '01',
    dos(t.iva),
    '04',
    dos(0), // impuesto al consumo
    '03',
    dos(0), // ICA
    dos(t.total),
    negocio.nit.replace(/\D/g, ''),
    documentoCliente.replace(/\D/g, ''),
    negocio.claveTecnica,
    '2',
  ].join('');
}

export async function calcularCufe(f: Factura, negocio: Negocio, documentoCliente: string): Promise<string> {
  const datos = new TextEncoder().encode(cadenaCufe(f, negocio, documentoCliente));
  const hash = await crypto.subtle.digest('SHA-384', datos);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
