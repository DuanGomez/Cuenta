// Dígito de verificación del NIT según el algoritmo de la DIAN (módulo 11).
const PESOS = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];

export function digitoVerificacion(nit: string): number | null {
  const digitos = nit.replace(/\D/g, '');
  if (!digitos || digitos.length > PESOS.length) return null;
  let suma = 0;
  [...digitos].reverse().forEach((d, i) => (suma += Number(d) * PESOS[i]!));
  const r = suma % 11;
  return r > 1 ? 11 - r : r;
}

/** 900123456 → "900.123.456-8" */
export function formatoNit(nit: string): string {
  const digitos = nit.replace(/\D/g, '');
  const dv = digitoVerificacion(digitos);
  const conPuntos = digitos.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return dv == null ? conPuntos : `${conPuntos}-${dv}`;
}

export function formatoDocumento(tipo: string, numero: string): string {
  if (tipo === 'NIT') return `NIT ${formatoNit(numero)}`;
  return `${tipo === 'CC' ? 'C.C.' : 'C.E.'} ${numero.replace(/\D/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}
