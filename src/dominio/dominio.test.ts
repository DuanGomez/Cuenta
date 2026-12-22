import { describe, expect, it } from 'vitest';
import { estado, plata, totales } from './calculos';
import { cadenaCufe, calcularCufe } from './cufe';
import { digitoVerificacion, formatoNit } from './nit';
import type { Factura, Negocio } from './tipos';

const negocio: Negocio = {
  nombre: 'Prueba', nit: '900373115', direccion: '', ciudad: 'Medellín', telefono: '', correo: '',
  prefijo: 'FE', resolucion: '', claveTecnica: 'fc8eac422eba16e22ffd8c6f94b3f40a6e38162c', siguienteNumero: 1,
};

const factura = (cambios: Partial<Factura> = {}): Factura => ({
  id: 'f1', numero: 'FE-1', clienteId: 'c1', emitida: '2026-12-22T16:00:00.000Z', plazo: 15, metodoPago: 'Transferencia',
  enviada: '2026-12-22T16:01:00.000Z', pagada: null, cufe: null, porWhatsapp: false, nota: '',
  lineas: [
    { productoId: 'p1', nombre: 'Diseño web', precio: 900000, iva: 19, cantidad: 1 },
    { productoId: 'p2', nombre: 'Soporte', precio: 60000, iva: 19, cantidad: 2 },
    { productoId: 'p3', nombre: 'Libro', precio: 50000, iva: 0, cantidad: 1 },
  ],
  ...cambios,
});

describe('totales', () => {
  it('suma subtotal, IVA por tarifa y total', () => {
    const t = totales(factura().lineas);
    expect(t.subtotal).toBe(1070000);
    expect(t.ivaPorTarifa[19]).toBe(193800);
    expect(t.iva).toBe(193800);
    expect(t.total).toBe(1263800);
  });
  it('formatea pesos colombianos', () => {
    expect(plata(1263800)).toBe('$1.263.800');
  });
});

describe('estado', () => {
  const ahora = Date.parse('2026-12-30T12:00:00Z');
  it('borrador si no se ha enviado', () => expect(estado(factura({ enviada: null }), ahora)).toBe('borrador'));
  it('enviada si no ha vencido', () => expect(estado(factura(), ahora)).toBe('enviada'));
  it('vencida pasado el plazo', () => expect(estado(factura({ plazo: 0 }), ahora)).toBe('vencida'));
  it('pagada gana a todo', () => expect(estado(factura({ plazo: 0, pagada: '2026-12-23' }), ahora)).toBe('pagada'));
});

describe('NIT', () => {
  it('calcula el dígito de verificación de la DIAN', () => {
    expect(digitoVerificacion('900373115')).toBe(3);
    expect(digitoVerificacion('800197268')).toBe(4); // DIAN
    expect(digitoVerificacion('890900608')).toBe(9);
  });
  it('lo muestra con puntos y guion', () => expect(formatoNit('800197268')).toBe('800.197.268-4'));
});

describe('CUFE', () => {
  it('arma la cadena en el orden de la norma', () => {
    expect(cadenaCufe(factura(), negocio, '900.108.281')).toBe(
      'FE-12026-12-2211:00:00-05:001070000.0001193800.00040.00030.001263800.00900373115900108281' +
        negocio.claveTecnica + '2',
    );
  });
  it('es un SHA-384 de 96 caracteres y cambia si cambia el total', async () => {
    const a = await calcularCufe(factura(), negocio, '900108281');
    const b = await calcularCufe(factura({ lineas: factura().lineas.slice(0, 1) }), negocio, '900108281');
    expect(a).toMatch(/^[0-9a-f]{96}$/);
    expect(a).not.toBe(b);
  });
});
