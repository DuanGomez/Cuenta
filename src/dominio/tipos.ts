export type TipoDocumento = 'NIT' | 'CC' | 'CE';
export type TarifaIva = 0 | 5 | 19;
export type Plazo = 0 | 15 | 30;

export interface Negocio {
  nombre: string;
  nit: string; // sin dígito de verificación
  direccion: string;
  ciudad: string;
  telefono: string;
  correo: string;
  prefijo: string;
  resolucion: string;
  claveTecnica: string;
  siguienteNumero: number;
}

export interface Cliente {
  id: string;
  nombre: string;
  tipoDoc: TipoDocumento;
  documento: string;
  correo: string;
  telefono: string;
  ciudad: string;
}

export interface Producto {
  id: string;
  nombre: string;
  precio: number;
  iva: TarifaIva;
}

export interface LineaFactura {
  productoId: string;
  nombre: string;
  precio: number;
  iva: TarifaIva;
  cantidad: number;
}

export interface Factura {
  id: string;
  numero: string;
  clienteId: string;
  lineas: LineaFactura[];
  emitida: string; // ISO
  plazo: Plazo;
  metodoPago: string;
  enviada: string | null; // ISO
  pagada: string | null; // ISO
  cufe: string | null;
  porWhatsapp: boolean;
  nota: string;
}

export type Estado = 'borrador' | 'enviada' | 'vencida' | 'pagada';

export interface Datos {
  version: 1;
  negocio: Negocio;
  clientes: Cliente[];
  productos: Producto[];
  facturas: Factura[];
}
