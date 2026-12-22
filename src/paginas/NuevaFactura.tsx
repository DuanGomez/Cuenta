import { useMemo, useState } from 'react';
import { useDatos } from '../datos/almacen';
import { plata, totales } from '../dominio/calculos';
import { formatoDocumento } from '../dominio/nit';
import type { Cliente, Factura, Plazo, Producto } from '../dominio/tipos';
import { Avatar, Hoja, I, Interruptor, Segmentado } from '../ui/comun';
import { Documento } from '../ui/Documento';
import { FormCliente, FormProducto } from '../ui/Formularios';
import { ir, parametro } from '../ruta';

const PASOS = ['Cliente', 'Productos', 'Revisar y enviar'];
const sinTildes = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export function NuevaFactura() {
  const { datos, despachar, nuevoId, emitir } = useDatos();
  const editar = parametro('editar');
  const existente = editar ? datos.facturas.find((f) => f.id === editar && !f.enviada) : undefined;

  const [factura, setFactura] = useState<Factura>(
    () =>
      existente ?? {
        id: nuevoId('f'),
        numero: `${datos.negocio.prefijo}-${String(datos.negocio.siguienteNumero).padStart(4, '0')}`,
        clienteId: parametro('cliente') ?? '',
        lineas: [],
        emitida: new Date().toISOString(),
        plazo: 15,
        metodoPago: 'Transferencia',
        enviada: null,
        pagada: null,
        cufe: null,
        porWhatsapp: true,
        nota: '',
      },
  );
  const [paso, setPaso] = useState(factura.clienteId ? 1 : 0);
  const [busqueda, setBusqueda] = useState('');
  const [hoja, setHoja] = useState<'cliente' | 'producto' | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const cliente = datos.clientes.find((c) => c.id === factura.clienteId);
  const t = totales(factura.lineas);

  const clientes = useMemo(() => {
    const q = sinTildes(busqueda.trim());
    // Los más facturados primero, como "recientes".
    const usos = new Map<string, string>();
    for (const f of datos.facturas) if ((usos.get(f.clienteId) ?? '') < f.emitida) usos.set(f.clienteId, f.emitida);
    return [...datos.clientes]
      .filter((c) => !q || sinTildes(`${c.nombre} ${c.documento} ${c.correo}`).includes(q))
      .sort((a, b) => (usos.get(b.id) ?? '').localeCompare(usos.get(a.id) ?? ''));
  }, [busqueda, datos.clientes, datos.facturas]);

  const cantidad = (p: Producto) => factura.lineas.find((l) => l.productoId === p.id)?.cantidad ?? 0;
  const ponerCantidad = (p: Producto, n: number) => {
    const sin = factura.lineas.filter((l) => l.productoId !== p.id);
    const previa = factura.lineas.find((l) => l.productoId === p.id);
    const lineas =
      n <= 0
        ? sin
        : previa
          ? factura.lineas.map((l) => (l.productoId === p.id ? { ...l, cantidad: n } : l))
          : [...sin, { productoId: p.id, nombre: p.nombre, precio: p.precio, iva: p.iva, cantidad: n }];
    setFactura({ ...factura, lineas });
  };

  const puedeSeguir = paso === 0 ? !!cliente : paso === 1 ? factura.lineas.length > 0 : true;
  const seguir = () => {
    if (!puedeSeguir) {
      setAviso(paso === 0 ? 'Elige a quién le facturas.' : 'Agrega al menos un producto o servicio.');
      return;
    }
    setAviso(null);
    setPaso(paso + 1);
  };

  const guardarBorrador = () => {
    despachar({ tipo: 'factura', factura });
    ir(`/facturas/${factura.id}`);
  };
  const enviar = async () => {
    setEnviando(true);
    const final = await emitir({ ...factura, emitida: new Date().toISOString() });
    ir(`/facturas/${final.id}?enviada=1`);
  };

  return (
    <div className="pagina nueva">
      <header className="barra-asistente">
        <a href="#/" className="enlace-volver">
          <I.Atras size={16} /> Cancelar
        </a>
        <h1>{existente ? 'Editar borrador' : 'Nueva factura'}</h1>
        <span className="sobretitulo">{factura.numero}</span>
      </header>

      <ol className="pasos-barra" aria-label="Pasos">
        {PASOS.map((nombre, i) => (
          <li key={nombre}>
            <button
              type="button"
              aria-current={paso === i ? 'step' : undefined}
              className={paso >= i ? 'hecho' : undefined}
              onClick={() => (i <= paso || (i === 1 && cliente) || (i === 2 && cliente && factura.lineas.length) ? setPaso(i) : undefined)}
            >
              <span className="barrita" aria-hidden="true" />
              <small>Paso {i + 1}</small>
              {nombre}
            </button>
          </li>
        ))}
      </ol>

      <div className="asistente">
        <section className="asistente-paso" aria-live="polite">
          {paso === 0 && (
            <>
              <h2 className="pregunta">¿A quién le facturas?</h2>
              <label className="buscador">
                <I.Buscar size={18} />
                <span className="oculto">Buscar cliente</span>
                <input type="search" placeholder="Busca por nombre, NIT o cédula" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
              </label>
              <p className="etiqueta-seccion">{busqueda ? 'Resultados' : 'Recientes'}</p>
              <div className="tarjeta opciones" role="radiogroup" aria-label="Clientes">
                {clientes.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={factura.clienteId === c.id}
                    className="opcion"
                    onClick={() => {
                      setFactura({ ...factura, clienteId: c.id });
                      setAviso(null);
                    }}
                  >
                    <Avatar nombre={c.nombre} />
                    <span className="fila-principal">
                      <strong>{c.nombre}</strong>
                      <span>
                        {formatoDocumento(c.tipoDoc, c.documento)} · {c.correo}
                      </span>
                    </span>
                    <span className="radio" aria-hidden="true">
                      <I.Check size={13} />
                    </span>
                  </button>
                ))}
                {!clientes.length && <p className="sin-filas">Nadie coincide con “{busqueda}”.</p>}
              </div>
              <button type="button" className="enlace grande" onClick={() => setHoja('cliente')}>
                <I.Mas size={16} /> Cliente nuevo
              </button>
            </>
          )}

          {paso === 1 && (
            <>
              <h2 className="pregunta">¿Qué le vendiste?</h2>
              <div className="tarjeta opciones">
                {datos.productos.map((p) => {
                  const n = cantidad(p);
                  return (
                    <div key={p.id} className={n ? 'producto elegido' : 'producto'}>
                      <span className="fila-principal">
                        <strong>{p.nombre}</strong>
                        <span>
                          {plata(p.precio)} c/u · {p.iva ? `IVA ${p.iva} %` : 'Exento de IVA'}
                        </span>
                      </span>
                      {n ? (
                        <span className="contador">
                          <button type="button" onClick={() => ponerCantidad(p, n - 1)} aria-label={`Quitar uno de ${p.nombre}`}>
                            −
                          </button>
                          <output aria-live="polite" aria-label={`Cantidad de ${p.nombre}`}>
                            {n}
                          </output>
                          <button type="button" onClick={() => ponerCantidad(p, n + 1)} aria-label={`Agregar uno de ${p.nombre}`}>
                            +
                          </button>
                        </span>
                      ) : (
                        <button type="button" className="boton chico" onClick={() => ponerCantidad(p, 1)} aria-label={`Agregar ${p.nombre}`}>
                          Agregar
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              <button type="button" className="enlace grande" onClick={() => setHoja('producto')}>
                <I.Mas size={16} /> Producto o servicio nuevo
              </button>
            </>
          )}

          {paso === 2 && (
            <>
              <h2 className="pregunta">Revisa y envía</h2>
              <div className="tarjeta ajustes-lista">
                <div className="ajuste">
                  <span>¿Cuándo te paga?</span>
                  <Segmentado<Plazo>
                    etiqueta="Plazo de pago"
                    valor={factura.plazo}
                    onCambio={(v) => setFactura({ ...factura, plazo: v })}
                    opciones={[
                      { valor: 0, nombre: 'De contado' },
                      { valor: 15, nombre: '15 días' },
                      { valor: 30, nombre: '30 días' },
                    ]}
                  />
                </div>
                <div className="ajuste">
                  <span>Cómo te paga</span>
                  <Segmentado<string>
                    etiqueta="Método de pago"
                    valor={factura.metodoPago}
                    onCambio={(v) => setFactura({ ...factura, metodoPago: v })}
                    opciones={['Transferencia', 'Nequi', 'Efectivo'].map((m) => ({ valor: m, nombre: m }))}
                  />
                </div>
                <div className="ajuste">
                  <span>Enviar también por WhatsApp</span>
                  <Interruptor etiqueta="Enviar también por WhatsApp" activo={factura.porWhatsapp} onCambio={(v) => setFactura({ ...factura, porWhatsapp: v })} />
                </div>
              </div>
              <p className="explicacion">
                Al enviar, Cuenta genera el CUFE de la factura electrónica (ambiente de pruebas) y la deja lista para mandarle a {cliente?.nombre} con un enlace para pagar.
              </p>
            </>
          )}

          {aviso && (
            <p className="aviso" role="alert">
              {aviso}
            </p>
          )}

          <div className="asistente-botones">
            {paso > 0 && (
              <button type="button" className="boton grande" onClick={() => setPaso(paso - 1)}>
                Atrás
              </button>
            )}
            {paso < 2 ? (
              <button type="button" className="boton primario grande crece" onClick={seguir} aria-disabled={!puedeSeguir}>
                Continuar{paso === 1 && factura.lineas.length ? ` · ${plata(t.total)}` : ''}
              </button>
            ) : (
              <>
                <button type="button" className="boton grande" onClick={guardarBorrador}>
                  Guardar borrador
                </button>
                <button type="button" className="boton primario grande crece" onClick={enviar} disabled={enviando}>
                  {enviando ? 'Enviando…' : `Enviar factura · ${plata(t.total)}`}
                </button>
              </>
            )}
          </div>
        </section>

        <aside className="asistente-vista" aria-label="Vista previa">
          <p className="etiqueta-seccion">Así la verá tu cliente</p>
          <Documento factura={factura} cliente={cliente} negocio={datos.negocio} />
        </aside>
      </div>

      <Hoja abierta={hoja === 'cliente'} titulo="Cliente nuevo" onCerrar={() => setHoja(null)}>
        {hoja === 'cliente' && (
          <FormCliente
            inicial={{ id: nuevoId('c'), nombre: busqueda, tipoDoc: 'NIT', documento: '', correo: '', telefono: '', ciudad: 'Medellín' } satisfies Cliente}
            onGuardar={(c) => {
              despachar({ tipo: 'cliente', cliente: c });
              setFactura({ ...factura, clienteId: c.id });
              setHoja(null);
              setBusqueda('');
            }}
          />
        )}
      </Hoja>
      <Hoja abierta={hoja === 'producto'} titulo="Producto o servicio nuevo" onCerrar={() => setHoja(null)}>
        {hoja === 'producto' && (
          <FormProducto
            inicial={{ id: nuevoId('p'), nombre: '', precio: 0, iva: 19 }}
            onGuardar={(p) => {
              despachar({ tipo: 'producto', producto: p });
              setFactura({ ...factura, lineas: [...factura.lineas, { productoId: p.id, nombre: p.nombre, precio: p.precio, iva: p.iva, cantidad: 1 }] });
              setHoja(null);
            }}
          />
        )}
      </Hoja>
    </div>
  );
}
