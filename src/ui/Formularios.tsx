import { useState, type FormEvent } from 'react';
import type { Cliente, Producto, TarifaIva, TipoDocumento } from '../dominio/tipos';
import { digitoVerificacion } from '../dominio/nit';
import { Campo, Segmentado } from './comun';

export function FormCliente({ inicial, onGuardar }: { inicial: Cliente; onGuardar: (c: Cliente) => void }) {
  const [c, setC] = useState(inicial);
  const [intento, setIntento] = useState(false);
  const cambia = (k: keyof Cliente) => (e: { target: { value: string } }) => setC({ ...c, [k]: e.target.value });
  const doc = c.documento.replace(/\D/g, '');
  const errores = {
    nombre: c.nombre.trim() ? null : 'Escribe el nombre o la razón social.',
    documento: doc.length >= 5 && doc.length <= 15 ? null : 'Escribe un número de documento válido.',
    correo: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.correo) ? null : 'Escribe un correo válido: ahí llega la factura.',
    telefono: !c.telefono || c.telefono.replace(/\D/g, '').length === 10 ? null : 'El celular tiene 10 dígitos.',
  };
  const dv = c.tipoDoc === 'NIT' && doc ? digitoVerificacion(doc) : null;
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setIntento(true);
    if (Object.values(errores).some(Boolean)) return;
    onGuardar({ ...c, nombre: c.nombre.trim(), documento: doc, telefono: c.telefono.replace(/\D/g, '') });
  };
  const err = (k: keyof typeof errores) => (intento ? errores[k] : null);
  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <Campo etiqueta="Nombre o razón social" value={c.nombre} onChange={cambia('nombre')} error={err('nombre')} autoComplete="organization" />
      <div className="campo">
        <span className="etiqueta">Tipo de documento</span>
        <Segmentado<TipoDocumento>
          etiqueta="Tipo de documento"
          valor={c.tipoDoc}
          onCambio={(v) => setC({ ...c, tipoDoc: v })}
          opciones={[
            { valor: 'NIT', nombre: 'NIT' },
            { valor: 'CC', nombre: 'Cédula' },
            { valor: 'CE', nombre: 'C. extranjería' },
          ]}
        />
      </div>
      <Campo
        etiqueta={c.tipoDoc === 'NIT' ? 'NIT (sin dígito de verificación)' : 'Número de documento'}
        inputMode="numeric"
        value={c.documento}
        onChange={cambia('documento')}
        error={err('documento')}
        ayuda={dv != null ? `Dígito de verificación: ${dv}` : undefined}
      />
      <Campo etiqueta="Correo" type="email" value={c.correo} onChange={cambia('correo')} error={err('correo')} autoComplete="email" />
      <div className="dos-columnas">
        <Campo etiqueta="Celular (opcional)" inputMode="tel" value={c.telefono} onChange={cambia('telefono')} error={err('telefono')} autoComplete="tel" />
        <Campo etiqueta="Ciudad" value={c.ciudad} onChange={cambia('ciudad')} autoComplete="address-level2" />
      </div>
      <button type="submit" className="boton primario grande ancho">
        Guardar cliente
      </button>
    </form>
  );
}

export function FormProducto({ inicial, onGuardar }: { inicial: Producto; onGuardar: (p: Producto) => void }) {
  const [p, setP] = useState({ ...inicial, precioTexto: inicial.precio ? String(inicial.precio) : '' });
  const [intento, setIntento] = useState(false);
  const precio = Number(p.precioTexto.replace(/\D/g, ''));
  const errores = {
    nombre: p.nombre.trim() ? null : 'Escribe el nombre del producto o servicio.',
    precio: precio > 0 ? null : 'Escribe el precio antes de IVA.',
  };
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setIntento(true);
    if (errores.nombre || errores.precio) return;
    onGuardar({ id: p.id, nombre: p.nombre.trim(), precio, iva: p.iva });
  };
  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <Campo etiqueta="Nombre" value={p.nombre} onChange={(e) => setP({ ...p, nombre: e.target.value })} error={intento ? errores.nombre : null} />
      <Campo
        etiqueta="Precio antes de IVA (pesos)"
        inputMode="numeric"
        value={p.precioTexto ? Number(p.precioTexto.replace(/\D/g, '') || 0).toLocaleString('es-CO') : ''}
        onChange={(e) => setP({ ...p, precioTexto: e.target.value.replace(/\D/g, '') })}
        error={intento ? errores.precio : null}
      />
      <div className="campo">
        <span className="etiqueta">IVA</span>
        <Segmentado<TarifaIva>
          etiqueta="Tarifa de IVA"
          valor={p.iva}
          onCambio={(v) => setP({ ...p, iva: v })}
          opciones={[
            { valor: 19, nombre: '19 %' },
            { valor: 5, nombre: '5 %' },
            { valor: 0, nombre: 'Exento' },
          ]}
        />
      </div>
      <button type="submit" className="boton primario grande ancho">
        Guardar producto
      </button>
    </form>
  );
}
