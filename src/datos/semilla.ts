import type { Cliente, Datos, Factura, LineaFactura, Plazo, Producto } from '../dominio/tipos';

const DIA = 86400000;

// Datos de ejemplo. Los negocios son inventados y los correos usan el dominio
// reservado example.com, para que nada le llegue a nadie real.
const clientes: Cliente[] = [
  { id: 'c1', nombre: 'Café del Parque', tipoDoc: 'NIT', documento: '901234567', correo: 'pagos@cafedelparque.example.com', telefono: '3001234567', ciudad: 'Medellín' },
  { id: 'c2', nombre: 'Estudio Norte', tipoDoc: 'NIT', documento: '900876543', correo: 'hola@estudionorte.example.com', telefono: '3017654321', ciudad: 'Envigado' },
  { id: 'c3', nombre: 'Laura Restrepo', tipoDoc: 'CC', documento: '1036123456', correo: 'laura@example.com', telefono: '3104567890', ciudad: 'Medellín' },
  { id: 'c4', nombre: 'Clínica Dental Sonrisa', tipoDoc: 'NIT', documento: '811222333', correo: 'contabilidad@sonrisa.example.com', telefono: '3209876543', ciudad: 'Itagüí' },
  { id: 'c5', nombre: 'Ferretería El Tornillo', tipoDoc: 'NIT', documento: '890456789', correo: 'compras@eltornillo.example.com', telefono: '3156781234', ciudad: 'Bello' },
  { id: 'c6', nombre: 'Panadería La Espiga', tipoDoc: 'NIT', documento: '901555777', correo: 'admin@laespiga.example.com', telefono: '3123456789', ciudad: 'Sabaneta' },
  { id: 'c7', nombre: 'Gimnasio Fuerte', tipoDoc: 'NIT', documento: '901888999', correo: 'gerencia@gimnasiofuerte.example.com', telefono: '3187654321', ciudad: 'Medellín' },
];

const productos: Producto[] = [
  { id: 'p1', nombre: 'Diseño de página web', precio: 900000, iva: 19 },
  { id: 'p2', nombre: 'Hora de soporte', precio: 60000, iva: 19 },
  { id: 'p3', nombre: 'Dominio y hosting (1 año)', precio: 180000, iva: 19 },
  { id: 'p4', nombre: 'Tienda en línea', precio: 2400000, iva: 19 },
  { id: 'p5', nombre: 'Mantenimiento mensual', precio: 350000, iva: 19 },
  { id: 'p6', nombre: 'Sesión de fotos de producto', precio: 420000, iva: 19 },
  { id: 'p7', nombre: 'Capacitación (no gravada)', precio: 250000, iva: 0 },
];

const linea = (id: string, cantidad = 1): LineaFactura => {
  const p = productos.find((x) => x.id === id)!;
  return { productoId: p.id, nombre: p.nombre, precio: p.precio, iva: p.iva, cantidad };
};

/** Crea los datos de ejemplo relativos a hoy, para que siempre se vean frescos. */
export function semilla(ahora = Date.now()): Datos {
  const hace = (dias: number, hora = 15) => {
    const d = new Date(ahora - dias * DIA);
    d.setUTCHours(hora + 5, 12, 0, 0);
    return d.toISOString();
  };
  // [cliente, días atrás, plazo, pagada a los N días (null = no), enviada, líneas]
  const plan: [string, number, Plazo, number | null, boolean, LineaFactura[]][] = [
    ['c3', 170, 0, 0, true, [linea('p1')]],
    ['c2', 160, 30, 12, true, [linea('p4')]],
    ['c1', 140, 15, 9, true, [linea('p5'), linea('p2', 3)]],
    ['c4', 125, 30, 20, true, [linea('p1'), linea('p3')]],
    ['c6', 110, 15, 4, true, [linea('p6')]],
    ['c2', 95, 30, 28, true, [linea('p5'), linea('p7')]],
    ['c7', 80, 15, 14, true, [linea('p4'), linea('p3')]],
    ['c1', 70, 15, 6, true, [linea('p5')]],
    ['c4', 60, 30, 25, true, [linea('p2', 6)]],
    ['c3', 50, 0, 0, true, [linea('p6'), linea('p7')]],
    ['c6', 40, 15, 10, true, [linea('p5'), linea('p2', 2)]],
    ['c5', 38, 15, null, true, [linea('p1'), linea('p2', 3)]],
    ['c2', 25, 30, 18, true, [linea('p4')]],
    ['c7', 20, 15, null, true, [linea('p5'), linea('p6')]],
    ['c1', 12, 15, 3, true, [linea('p5'), linea('p2', 2)]],
    ['c4', 6, 30, null, true, [linea('p1'), linea('p3')]],
    ['c2', 3, 15, null, true, [linea('p5'), linea('p2', 4)]],
    ['c1', 1, 15, null, true, [linea('p1'), linea('p2', 2), linea('p3')]],
    ['c7', 0, 15, null, false, [linea('p5')]],
  ];
  const facturas: Factura[] = plan.map(([clienteId, dias, plazo, pagoEn, enviada, lineas], i) => ({
    id: `f${i + 1}`,
    numero: `FE-${String(i + 101).padStart(4, '0')}`,
    clienteId,
    lineas,
    emitida: hace(dias, 10 + (i % 7)),
    plazo,
    metodoPago: ['Transferencia', 'Nequi', 'Efectivo'][i % 3]!,
    enviada: enviada ? hace(dias, 10 + (i % 7)) : null,
    pagada: pagoEn == null ? null : hace(dias - pagoEn, 11),
    // Se calcula al abrir la app (es asíncrono); aquí queda pendiente.
    cufe: null,
    porWhatsapp: i % 2 === 0,
    nota: '',
  }));

  return {
    version: 1,
    negocio: {
      nombre: 'Tu Negocio S.A.S.',
      nit: '900373115',
      direccion: 'Calle 10 # 40-20',
      ciudad: 'Medellín',
      telefono: '604 000 0000',
      correo: 'facturas@tunegocio.example.com',
      prefijo: 'FE',
      resolucion: '18760000001 · pruebas',
      claveTecnica: 'fc8eac422eba16e22ffd8c6f94b3f40a6e38162c',
      siguienteNumero: 101 + plan.length,
    },
    clientes,
    productos,
    facturas,
  };
}
