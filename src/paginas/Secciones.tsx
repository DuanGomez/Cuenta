import { useMemo, useState } from 'react';
import { useDatos } from '../datos/almacen';
import { estado, plata, totales } from '../dominio/calculos';
import { digitoVerificacion, formatoDocumento } from '../dominio/nit';
import type { Cliente, Negocio, Producto } from '../dominio/tipos';
import { Avatar, Campo, Hoja, I, PildoraEstado, Vacio } from '../ui/comun';
import { Documento } from '../ui/Documento';
import { FormCliente, FormProducto } from '../ui/Formularios';
import { ir } from '../ruta';

/* ---------------- Clientes ---------------- */

export function Clientes() {
  const { datos, despachar, nuevoId } = useDatos();
  const [editando, setEditando] = useState<Cliente | null>(null);
  const [texto, setTexto] = useState('');

  const filas = useMemo(() => {
    const q = texto.toLowerCase().trim();
    return datos.clientes
      .filter((c) => !q || `${c.nombre} ${c.documento} ${c.correo}`.toLowerCase().includes(q))
      .map((c) => {
        const suyas = datos.facturas.filter((f) => f.clienteId === c.id);
        const debe = suyas.filter((f) => ['enviada', 'vencida'].includes(estado(f))).reduce((a, f) => a + totales(f.lineas).total, 0);
        const vencida = suyas.some((f) => estado(f) === 'vencida');
        const total = suyas.filter((f) => f.enviada).reduce((a, f) => a + totales(f.lineas).total, 0);
        return { c, n: suyas.length, debe, vencida, total };
      })
      .sort((a, b) => b.total - a.total);
  }, [datos.clientes, datos.facturas, texto]);

  return (
    <div className="pagina">
      <header className="pagina-cabeza">
        <div>
          <h1>Clientes</h1>
          <p className="sobretitulo">{datos.clientes.length} clientes</p>
        </div>
        <button
          type="button"
          className="boton primario grande"
          onClick={() => setEditando({ id: nuevoId('c'), nombre: '', tipoDoc: 'NIT', documento: '', correo: '', telefono: '', ciudad: 'Medellín' })}
        >
          <I.Mas size={18} /> Cliente nuevo
        </button>
      </header>
      <div className="barra-filtros">
        <label className="buscador">
          <I.Buscar size={18} />
          <span className="oculto">Buscar clientes</span>
          <input type="search" placeholder="Buscar por nombre, documento o correo" value={texto} onChange={(e) => setTexto(e.target.value)} />
        </label>
      </div>
      <section className="tarjeta" aria-label="Lista de clientes">
        {!filas.length && <p className="sin-filas">No hay clientes que coincidan.</p>}
        <ul className="filas">
          {filas.map(({ c, n, debe, vencida, total }) => (
            <li key={c.id}>
              <div className="fila">
                <Avatar nombre={c.nombre} />
                <span className="fila-principal">
                  <strong>{c.nombre}</strong>
                  <span>
                    {formatoDocumento(c.tipoDoc, c.documento)} · {c.ciudad}
                  </span>
                </span>
                <span className="fila-detalle">
                  {n} {n === 1 ? 'factura' : 'facturas'} · {plata(total)} en total
                </span>
                {debe ? <span className={vencida ? 'pildora vencida' : 'pildora enviada'}>Debe {plata(debe)}</span> : <span className="pildora pagada">Al día</span>}
                <span className="fila-botones">
                  <a href={`#/nueva?cliente=${c.id}`} className="boton chico">
                    Facturar
                  </a>
                  <button type="button" className="boton chico" onClick={() => setEditando(c)} aria-label={`Editar ${c.nombre}`}>
                    Editar
                  </button>
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <Hoja abierta={!!editando} titulo={editando && datos.clientes.some((c) => c.id === editando.id) ? 'Editar cliente' : 'Cliente nuevo'} onCerrar={() => setEditando(null)}>
        {editando && (
          <FormCliente
            key={editando.id}
            inicial={editando}
            onGuardar={(c) => {
              despachar({ tipo: 'cliente', cliente: c });
              setEditando(null);
            }}
          />
        )}
      </Hoja>
    </div>
  );
}

/* ---------------- Productos ---------------- */

export function Productos() {
  const { datos, despachar, nuevoId } = useDatos();
  const [editando, setEditando] = useState<Producto | null>(null);
  const vendidos = useMemo(() => {
    const m = new Map<string, number>();
    for (const f of datos.facturas) if (f.enviada) for (const l of f.lineas) m.set(l.productoId, (m.get(l.productoId) ?? 0) + l.cantidad);
    return m;
  }, [datos.facturas]);
  const existe = editando && datos.productos.some((p) => p.id === editando.id);

  return (
    <div className="pagina">
      <header className="pagina-cabeza">
        <div>
          <h1>Productos y servicios</h1>
          <p className="sobretitulo">Lo que vendes, con su precio e IVA, listo para facturar</p>
        </div>
        <button type="button" className="boton primario grande" onClick={() => setEditando({ id: nuevoId('p'), nombre: '', precio: 0, iva: 19 })}>
          <I.Mas size={18} /> Nuevo
        </button>
      </header>
      <section className="tarjeta" aria-label="Productos">
        {!datos.productos.length && <Vacio titulo="Aún no tienes productos" texto="Agrega lo que vendes para facturar en segundos." />}
        <ul className="filas">
          {datos.productos.map((p) => (
            <li key={p.id}>
              <div className="fila">
                <span className="icono-producto" aria-hidden="true">
                  <I.Productos size={20} />
                </span>
                <span className="fila-principal">
                  <strong>{p.nombre}</strong>
                  <span>{p.iva ? `IVA ${p.iva} %` : 'Exento de IVA'}</span>
                </span>
                <span className="fila-detalle">{vendidos.get(p.id) ?? 0} vendidos</span>
                <strong className="fila-total">{plata(p.precio)}</strong>
                <button type="button" className="boton chico" onClick={() => setEditando(p)} aria-label={`Editar ${p.nombre}`}>
                  Editar
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <Hoja abierta={!!editando} titulo={existe ? 'Editar producto' : 'Producto o servicio nuevo'} onCerrar={() => setEditando(null)}>
        {editando && (
          <>
            <FormProducto
              key={editando.id}
              inicial={editando}
              onGuardar={(p) => {
                despachar({ tipo: 'producto', producto: p });
                setEditando(null);
              }}
            />
            {existe && (
              <button
                type="button"
                className="boton peligro ancho espacio-arriba"
                onClick={() => {
                  despachar({ tipo: 'eliminarProducto', id: editando.id });
                  setEditando(null);
                }}
              >
                Eliminar del catálogo
              </button>
            )}
          </>
        )}
      </Hoja>
    </div>
  );
}

/* ---------------- Reportes ---------------- */

const MESES = new Intl.DateTimeFormat('es-CO', { month: 'short', timeZone: 'America/Bogota' });

export function Reportes() {
  const { datos, cliente } = useDatos();
  const r = useMemo(() => {
    const ahora = new Date();
    const meses = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(Date.UTC(ahora.getUTCFullYear(), ahora.getUTCMonth() - 5 + i, 15));
      return { clave: d.toISOString().slice(0, 7), nombre: MESES.format(d).replace('.', ''), facturado: 0, cobrado: 0, iva: 0 };
    });
    const porCliente = new Map<string, number>();
    for (const f of datos.facturas) {
      if (!f.enviada) continue;
      const t = totales(f.lineas);
      const m = meses.find((x) => x.clave === f.emitida.slice(0, 7));
      if (m) {
        m.facturado += t.total;
        m.iva += t.iva;
      }
      const mp = f.pagada && meses.find((x) => x.clave === f.pagada!.slice(0, 7));
      if (mp) mp.cobrado += t.total;
      porCliente.set(f.clienteId, (porCliente.get(f.clienteId) ?? 0) + t.total);
    }
    const top = [...porCliente.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const pagadas = datos.facturas.filter((f) => f.pagada && f.enviada);
    const diasPago = pagadas.length
      ? Math.round(pagadas.reduce((a, f) => a + (Date.parse(f.pagada!) - Date.parse(f.enviada!)) / 86400000, 0) / pagadas.length)
      : 0;
    return { meses, top, diasPago };
  }, [datos.facturas]);

  const maximo = Math.max(1, ...r.meses.map((m) => Math.max(m.facturado, m.cobrado)));
  const actual = r.meses[r.meses.length - 1]!;
  const totalTop = Math.max(1, ...r.top.map(([, v]) => v));

  return (
    <div className="pagina">
      <header className="pagina-cabeza">
        <div>
          <h1>Reportes</h1>
          <p className="sobretitulo">Últimos 6 meses</p>
        </div>
      </header>
      <section className="metricas" aria-label="Este mes">
        <div className="tarjeta metrica">
          <span>Facturado este mes</span>
          <strong>{plata(actual.facturado)}</strong>
        </div>
        <div className="tarjeta metrica">
          <span>IVA generado este mes</span>
          <strong>{plata(actual.iva)}</strong>
          <small>Para tu declaración bimestral</small>
        </div>
        <div className="tarjeta metrica">
          <span>Tus clientes pagan en</span>
          <strong>{r.diasPago} días</strong>
          <small>en promedio</small>
        </div>
      </section>

      <section className="tarjeta grafica" aria-labelledby="t-grafica">
        <header className="lista-cabeza">
          <h2 id="t-grafica">Facturado y cobrado</h2>
          <div className="leyenda" aria-hidden="true">
            <span>
              <i className="azul" /> Facturado
            </span>
            <span>
              <i className="verde" /> Cobrado
            </span>
          </div>
        </header>
        <div className="barras" role="img" aria-label={r.meses.map((m) => `${m.nombre}: facturado ${plata(m.facturado)}, cobrado ${plata(m.cobrado)}`).join('; ')}>
          {r.meses.map((m) => (
            <div key={m.clave} className="mes">
              <div className="par">
                <span className="barra azul" style={{ height: `${(m.facturado / maximo) * 100}%` }} title={`Facturado ${plata(m.facturado)}`} />
                <span className="barra verde" style={{ height: `${(m.cobrado / maximo) * 100}%` }} title={`Cobrado ${plata(m.cobrado)}`} />
              </div>
              <span className="mes-nombre">{m.nombre}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="tarjeta" aria-labelledby="t-top">
        <header className="lista-cabeza">
          <h2 id="t-top">Tus mejores clientes</h2>
        </header>
        <ul className="ranking">
          {r.top.map(([id, valor]) => {
            const c = cliente(id);
            return (
              <li key={id}>
                <Avatar nombre={c?.nombre ?? '?'} />
                <span className="ranking-texto">
                  <span>
                    <strong>{c?.nombre}</strong>
                    <b>{plata(valor)}</b>
                  </span>
                  <span className="ranking-barra">
                    <span style={{ width: `${(valor / totalTop) * 100}%` }} />
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

/* ---------------- Ajustes ---------------- */

export function Ajustes() {
  const { datos, despachar } = useDatos();
  const [n, setN] = useState<Negocio>(datos.negocio);
  const [guardado, setGuardado] = useState(false);
  const cambia = (k: keyof Negocio) => (e: { target: { value: string } }) => {
    setN({ ...n, [k]: e.target.value });
    setGuardado(false);
  };
  const dv = digitoVerificacion(n.nit);
  return (
    <div className="pagina angosta">
      <header className="pagina-cabeza">
        <div>
          <h1>Ajustes</h1>
          <p className="sobretitulo">Los datos de tu negocio que salen en cada factura</p>
        </div>
      </header>
      <a href="#/productos" className="tarjeta fila enlace-fila">
        <span className="icono-producto" aria-hidden="true">
          <I.Productos size={20} />
        </span>
        <span className="fila-principal">
          <strong>Productos y servicios</strong>
          <span>{datos.productos.length} en tu catálogo</span>
        </span>
        <I.Chevron />
      </a>
      <form
        className="tarjeta formulario"
        onSubmit={(e) => {
          e.preventDefault();
          despachar({ tipo: 'negocio', negocio: { ...n, nit: n.nit.replace(/\D/g, '') } });
          setGuardado(true);
        }}
      >
        <h2>Tu negocio</h2>
        <Campo etiqueta="Razón social" value={n.nombre} onChange={cambia('nombre')} />
        <Campo etiqueta="NIT (sin dígito de verificación)" inputMode="numeric" value={n.nit} onChange={cambia('nit')} ayuda={dv != null ? `Dígito de verificación: ${dv}` : undefined} />
        <div className="dos-columnas">
          <Campo etiqueta="Dirección" value={n.direccion} onChange={cambia('direccion')} />
          <Campo etiqueta="Ciudad" value={n.ciudad} onChange={cambia('ciudad')} />
        </div>
        <div className="dos-columnas">
          <Campo etiqueta="Teléfono" value={n.telefono} onChange={cambia('telefono')} />
          <Campo etiqueta="Correo" type="email" value={n.correo} onChange={cambia('correo')} />
        </div>
        <h2>Numeración</h2>
        <div className="dos-columnas">
          <Campo etiqueta="Prefijo" value={n.prefijo} onChange={cambia('prefijo')} />
          <Campo etiqueta="Resolución DIAN" value={n.resolucion} onChange={cambia('resolucion')} />
        </div>
        <button type="submit" className="boton primario grande ancho">
          {guardado ? 'Guardado' : 'Guardar cambios'}
        </button>
      </form>
      <section className="tarjeta formulario">
        <h2>Datos de ejemplo</h2>
        <p className="explicacion">Todo se guarda en este navegador. Si quieres empezar de nuevo, vuelve a los datos de ejemplo.</p>
        <button
          type="button"
          className="boton peligro ancho"
          onClick={() => {
            if (window.confirm('¿Volver a los datos de ejemplo? Se borran las facturas, clientes y productos que creaste.')) {
              despachar({ tipo: 'reiniciar' });
              ir('/');
            }
          }}
        >
          Restablecer datos de ejemplo
        </button>
      </section>
    </div>
  );
}

/* ---------------- Página de pago (lo que abre el cliente) ---------------- */

export function Pagar({ id }: { id: string }) {
  const { datos, cliente, despachar } = useDatos();
  const f = datos.facturas.find((x) => x.id === id);
  if (!f || !f.enviada)
    return (
      <div className="pago">
        <Vacio titulo="Esta factura no está disponible" texto="Pídele al negocio que te la envíe de nuevo." />
      </div>
    );
  const e = estado(f);
  const { total } = totales(f.lineas);
  return (
    <div className="pago">
      <header className="pago-cabeza">
        <span className="sobretitulo">Factura de {datos.negocio.nombre}</span>
        <h1>{plata(total)}</h1>
        <PildoraEstado estado={e} />
      </header>
      {e === 'pagada' ? (
        <p className="exito-texto">
          <I.Check size={18} /> ¡Gracias! Esta factura ya está pagada.
        </p>
      ) : (
        <section className="tarjeta formulario">
          <h2>Cómo pagar</h2>
          <p className="explicacion">
            {f.metodoPago === 'Efectivo'
              ? 'Puedes pagar en efectivo en el local.'
              : `Paga por ${f.metodoPago} y envía el comprobante. En esta demo no se mueve plata de verdad.`}
          </p>
          <button type="button" className="boton primario grande ancho" onClick={() => despachar({ tipo: 'pagada', id: f.id, fecha: new Date().toISOString() })}>
            Ya pagué (demo)
          </button>
        </section>
      )}
      <Documento factura={f} cliente={cliente(f.clienteId)} negocio={datos.negocio} />
      <a href="#/" className="enlace volver-app">
        Volver a Cuenta
      </a>
    </div>
  );
}
