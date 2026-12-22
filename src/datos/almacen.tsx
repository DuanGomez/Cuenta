import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { Cliente, Datos, Factura, Negocio, Producto } from '../dominio/tipos';
import { calcularCufe } from '../dominio/cufe';
import { semilla } from './semilla';

const CLAVE = 'cuenta:datos:v1';

type Accion =
  | { tipo: 'factura'; factura: Factura }
  | { tipo: 'cufe'; id: string; cufe: string }
  | { tipo: 'pagada'; id: string; fecha: string | null }
  | { tipo: 'eliminarFactura'; id: string }
  | { tipo: 'cliente'; cliente: Cliente }
  | { tipo: 'producto'; producto: Producto }
  | { tipo: 'eliminarProducto'; id: string }
  | { tipo: 'negocio'; negocio: Negocio }
  | { tipo: 'reiniciar' };

function reducir(d: Datos, a: Accion): Datos {
  switch (a.tipo) {
    case 'factura': {
      const existe = d.facturas.some((f) => f.id === a.factura.id);
      return {
        ...d,
        facturas: existe ? d.facturas.map((f) => (f.id === a.factura.id ? a.factura : f)) : [...d.facturas, a.factura],
        negocio: existe ? d.negocio : { ...d.negocio, siguienteNumero: d.negocio.siguienteNumero + 1 },
      };
    }
    case 'cufe':
      return { ...d, facturas: d.facturas.map((f) => (f.id === a.id ? { ...f, cufe: a.cufe } : f)) };
    case 'pagada':
      return { ...d, facturas: d.facturas.map((f) => (f.id === a.id ? { ...f, pagada: a.fecha } : f)) };
    case 'eliminarFactura':
      return { ...d, facturas: d.facturas.filter((f) => f.id !== a.id || f.enviada) };
    case 'cliente': {
      const existe = d.clientes.some((c) => c.id === a.cliente.id);
      return { ...d, clientes: existe ? d.clientes.map((c) => (c.id === a.cliente.id ? a.cliente : c)) : [...d.clientes, a.cliente] };
    }
    case 'producto': {
      const existe = d.productos.some((p) => p.id === a.producto.id);
      return { ...d, productos: existe ? d.productos.map((p) => (p.id === a.producto.id ? a.producto : p)) : [...d.productos, a.producto] };
    }
    case 'eliminarProducto':
      return { ...d, productos: d.productos.filter((p) => p.id !== a.id) };
    case 'negocio':
      return { ...d, negocio: a.negocio };
    case 'reiniciar':
      return semilla();
  }
}

function cargar(): Datos {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado) {
      const d = JSON.parse(guardado) as Datos;
      if (d.version === 1) return d;
    }
  } catch {
    /* almacenamiento no disponible o dañado: se arranca con los datos de ejemplo */
  }
  return semilla();
}

interface Almacen {
  datos: Datos;
  despachar: (a: Accion) => void;
  cliente: (id: string) => Cliente | undefined;
  nuevoId: (prefijo: string) => string;
  emitir: (f: Factura) => Promise<Factura>;
}

const Contexto = createContext<Almacen | null>(null);

export function ProveedorDatos({ children }: { children: ReactNode }) {
  const [datos, despachar] = useReducer(reducir, undefined, cargar);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(datos));
    } catch {
      /* sin almacenamiento: la app sigue funcionando en memoria */
    }
  }, [datos]);

  // Completa los CUFE que falten (los datos de ejemplo nacen sin él).
  useEffect(() => {
    for (const f of datos.facturas) {
      if (f.enviada && !f.cufe) {
        const c = datos.clientes.find((x) => x.id === f.clienteId);
        if (c) calcularCufe(f, datos.negocio, c.documento).then((cufe) => despachar({ tipo: 'cufe', id: f.id, cufe }));
      }
    }
  }, [datos.facturas, datos.clientes, datos.negocio]);

  const cliente = useCallback((id: string) => datos.clientes.find((c) => c.id === id), [datos.clientes]);
  const nuevoId = useCallback((p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, []);

  const emitir = useCallback(
    async (f: Factura) => {
      const c = datos.clientes.find((x) => x.id === f.clienteId);
      const enviada = { ...f, enviada: new Date().toISOString() };
      const cufe = c ? await calcularCufe(enviada, datos.negocio, c.documento) : null;
      const final = { ...enviada, cufe };
      despachar({ tipo: 'factura', factura: final });
      return final;
    },
    [datos.clientes, datos.negocio],
  );

  const valor = useMemo(() => ({ datos, despachar, cliente, nuevoId, emitir }), [datos, cliente, nuevoId, emitir]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useDatos(): Almacen {
  const c = useContext(Contexto);
  if (!c) throw new Error('useDatos fuera del proveedor');
  return c;
}
