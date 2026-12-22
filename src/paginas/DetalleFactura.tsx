import { useState } from 'react';
import { useDatos } from '../datos/almacen';
import { dia, diaLargo, estado, plata, totales, vencimiento } from '../dominio/calculos';
import { Documento } from '../ui/Documento';
import { I, PildoraEstado, Vacio } from '../ui/comun';
import { ir, parametro } from '../ruta';

const hora = (iso: string) =>
  new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Bogota' }).format(new Date(iso));

export function DetalleFactura({ id }: { id: string }) {
  const { datos, cliente, despachar, emitir } = useDatos();
  const [copiado, setCopiado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const f = datos.facturas.find((x) => x.id === id);

  if (!f)
    return (
      <div className="pagina">
        <Vacio titulo="No encontramos esa factura" texto="Puede que se haya borrado.">
          <a href="#/facturas" className="boton">
            Ver facturas
          </a>
        </Vacio>
      </div>
    );

  const c = cliente(f.clienteId);
  const e = estado(f);
  const { total } = totales(f.lineas);
  const recienEnviada = parametro('enviada') === '1';
  const enlacePago = `${window.location.origin}${window.location.pathname}#/pagar/${f.id}`;
  const mensaje = `Hola${c ? ` ${c.nombre}` : ''}, te comparto la factura ${f.numero} por ${plata(total)}${
    f.plazo ? `, que vence el ${diaLargo(vencimiento(f))}` : ''
  }. Puedes verla y pagarla aquí: ${enlacePago}`;
  const whatsapp = c ? `https://wa.me/57${c.telefono.replace(/\D/g, '')}?text=${encodeURIComponent(mensaje)}` : null;
  const correo = c ? `mailto:${c.correo}?subject=${encodeURIComponent(`Factura ${f.numero}`)}&body=${encodeURIComponent(mensaje)}` : null;

  const pasos = [
    { titulo: 'Creada', detalle: `${f.lineas.length} ${f.lineas.length === 1 ? 'producto' : 'productos'} · ${plata(total)}`, cuando: f.emitida, listo: true },
    { titulo: 'Validada (ambiente de pruebas DIAN)', detalle: f.cufe ? `CUFE ${f.cufe.slice(0, 16)}…` : 'Se valida al enviarla', cuando: f.enviada, listo: !!f.enviada },
    { titulo: `Enviada a ${c?.nombre ?? 'tu cliente'}`, detalle: f.porWhatsapp ? 'Correo y WhatsApp con enlace de pago' : 'Correo con enlace de pago', cuando: f.enviada, listo: !!f.enviada },
    {
      titulo: 'Pagada',
      detalle: f.pagada ? `Recibido por ${f.metodoPago.toLowerCase()}` : e === 'vencida' ? `Venció el ${diaLargo(vencimiento(f))}` : 'Te avisamos cuando llegue el pago',
      cuando: f.pagada,
      listo: !!f.pagada,
    },
  ];

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(enlacePago);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2500);
    } catch {
      window.prompt('Copia el enlace de pago', enlacePago);
    }
  };

  return (
    <div className="pagina detalle">
      <div className="barra-volver no-imprimir">
        <a href="#/facturas" className="enlace-volver">
          <I.Atras size={16} /> Facturas
        </a>
      </div>

      {recienEnviada && e !== 'borrador' ? (
        <section className="exito no-imprimir" aria-live="polite">
          <span className="exito-check">
            <I.Check size={40} />
          </span>
          <h1>Factura enviada</h1>
          <p>
            {c?.nombre} la recibió{f.porWhatsapp ? ' por correo y WhatsApp' : ' por correo'}.
            <br />
            Te avisamos apenas te pague.
          </p>
          <strong className="exito-total">{plata(total)}</strong>
          <span className="sobretitulo">{f.plazo ? `Vence el ${diaLargo(vencimiento(f))} · ${f.plazo} días` : 'De contado'}</span>
        </section>
      ) : (
        <header className="pagina-cabeza no-imprimir">
          <div>
            <p className="sobretitulo">
              {f.numero} · {dia(f.emitida)}
            </p>
            <h1>{c?.nombre ?? 'Cliente eliminado'}</h1>
          </div>
          <div className="cabeza-total">
            <PildoraEstado estado={e} />
            <strong>{plata(total)}</strong>
          </div>
        </header>
      )}

      <div className="detalle-cuerpo">
        <div className="detalle-col no-imprimir">
          <section className="tarjeta pasos" aria-label="Estado de la factura">
            <ol>
              {pasos.map((p) => (
                <li key={p.titulo} className={p.listo ? 'listo' : undefined}>
                  <span className="paso-punto" aria-hidden="true">
                    {p.listo && <I.Check size={14} />}
                  </span>
                  <span className="paso-texto">
                    <strong>{p.titulo}</strong>
                    <span>{p.detalle}</span>
                  </span>
                  <span className="paso-hora">{p.cuando && p.listo ? `${dia(p.cuando)}, ${hora(p.cuando)}` : '—'}</span>
                </li>
              ))}
            </ol>
          </section>

          {e === 'borrador' ? (
            <div className="acciones">
              <button
                type="button"
                className="boton primario grande ancho"
                disabled={enviando || !c}
                onClick={async () => {
                  setEnviando(true);
                  await emitir(f);
                  ir(`/facturas/${f.id}?enviada=1`);
                }}
              >
                {enviando ? 'Enviando…' : `Enviar factura · ${plata(total)}`}
              </button>
              <a href={`#/nueva?editar=${f.id}`} className="boton ancho">
                Editar borrador
              </a>
              <button
                type="button"
                className="boton peligro ancho"
                onClick={() => {
                  if (window.confirm('¿Borrar este borrador? No se puede deshacer.')) {
                    despachar({ tipo: 'eliminarFactura', id: f.id });
                    ir('/facturas');
                  }
                }}
              >
                Borrar borrador
              </button>
            </div>
          ) : (
            <>
              <div className="acciones-rejilla">
                <button type="button" className="accion" onClick={copiar}>
                  <I.Enlace size={22} />
                  {copiado ? 'Enlace copiado' : 'Copiar enlace de pago'}
                </button>
                <button type="button" className="accion" onClick={() => window.print()}>
                  <I.Descargar size={22} />
                  Descargar PDF
                </button>
                {whatsapp && (
                  <a className="accion" href={whatsapp} target="_blank" rel="noreferrer">
                    <I.WhatsApp size={22} />
                    {e === 'vencida' ? 'Recordar por WhatsApp' : 'Enviar por WhatsApp'}
                  </a>
                )}
                {correo && (
                  <a className="accion" href={correo}>
                    <I.Correo size={22} />
                    Enviar por correo
                  </a>
                )}
              </div>
              {e === 'pagada' ? (
                <button type="button" className="boton ancho" onClick={() => despachar({ tipo: 'pagada', id: f.id, fecha: null })}>
                  Marcar como no pagada
                </button>
              ) : (
                <button
                  type="button"
                  className="boton primario grande ancho"
                  onClick={() => despachar({ tipo: 'pagada', id: f.id, fecha: new Date().toISOString() })}
                >
                  <I.Check size={18} /> Ya me pagó
                </button>
              )}
              {recienEnviada && (
                <a href="#/nueva" className="boton ancho">
                  <I.Mas size={16} /> Otra factura
                </a>
              )}
            </>
          )}
        </div>

        <div className="detalle-doc">
          <p className="etiqueta-seccion no-imprimir">Así la ve tu cliente</p>
          <Documento factura={f} cliente={c} negocio={datos.negocio} />
        </div>
      </div>
    </div>
  );
}
