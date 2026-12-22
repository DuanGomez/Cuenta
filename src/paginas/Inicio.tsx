import { useMemo, useState } from 'react';
import { useDatos } from '../datos/almacen';
import { dia, estado, plata, totales, vencimiento } from '../dominio/calculos';
import type { Estado, Factura } from '../dominio/tipos';
import { Avatar, I, PildoraEstado, Segmentado } from '../ui/comun';

const saludo = () => {
  const h = Number(new Intl.DateTimeFormat('es-CO', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Bogota' }).format(new Date()));
  return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
};
const hoy = () =>
  new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Bogota' })
    .format(new Date())
    .replace(/^./, (c) => c.toUpperCase());

type Filtro = 'todas' | 'cobrar' | 'vencida' | 'pagada';

export function Inicio() {
  const { datos } = useDatos();
  const [filtro, setFiltro] = useState<Filtro>('todas');

  const resumen = useMemo(() => {
    const ahora = new Date();
    const mes = ahora.toISOString().slice(0, 7);
    let porCobrar = 0;
    let abiertas = 0;
    let vencido = 0;
    let vencidas = 0;
    let cobradoMes = 0;
    let pagadasMes = 0;
    for (const f of datos.facturas) {
      const e = estado(f);
      const { total } = totales(f.lineas);
      if (e === 'enviada' || e === 'vencida') {
        porCobrar += total;
        abiertas++;
      }
      if (e === 'vencida') {
        vencido += total;
        vencidas++;
      }
      if (f.pagada?.startsWith(mes)) {
        cobradoMes += total;
        pagadasMes++;
      }
    }
    return { porCobrar, abiertas, vencido, vencidas, cobradoMes, pagadasMes };
  }, [datos.facturas]);

  const recientes = useMemo(() => {
    const coincide = (e: Estado) =>
      filtro === 'todas' || (filtro === 'cobrar' ? e === 'enviada' || e === 'vencida' : e === filtro);
    return [...datos.facturas]
      .sort((a, b) => b.emitida.localeCompare(a.emitida))
      .filter((f) => coincide(estado(f)))
      .slice(0, 8);
  }, [datos.facturas, filtro]);

  const mesNombre = new Intl.DateTimeFormat('es-CO', { month: 'long', timeZone: 'America/Bogota' }).format(new Date());

  return (
    <div className="pagina">
      <header className="pagina-cabeza">
        <div>
          <p className="sobretitulo">{hoy()}</p>
          <h1>{saludo()}</h1>
        </div>
        <a href="#/nueva" className="boton primario grande">
          <I.Mas size={18} /> Nueva factura
        </a>
      </header>

      <section className="metricas" aria-label="Resumen">
        <div className="tarjeta metrica">
          <span>Por cobrar</span>
          <strong>{plata(resumen.porCobrar)}</strong>
          <small>
            {resumen.abiertas} {resumen.abiertas === 1 ? 'factura abierta' : 'facturas abiertas'}
          </small>
        </div>
        <div className="tarjeta metrica">
          <span>Cobrado en {mesNombre}</span>
          <strong className="verde">{plata(resumen.cobradoMes)}</strong>
          <small>
            {resumen.pagadasMes} {resumen.pagadasMes === 1 ? 'factura pagada' : 'facturas pagadas'}
          </small>
        </div>
        <div className="tarjeta metrica">
          <span>Vencido</span>
          <strong className={resumen.vencido ? 'rojo' : undefined}>{plata(resumen.vencido)}</strong>
          {resumen.vencidas ? (
            <button type="button" className="enlace" onClick={() => setFiltro('vencida')}>
              Ver {resumen.vencidas} {resumen.vencidas === 1 ? 'vencida' : 'vencidas'}
            </button>
          ) : (
            <small>Todo al día</small>
          )}
        </div>
      </section>

      <section className="tarjeta lista-facturas" aria-labelledby="t-recientes">
        <header className="lista-cabeza">
          <h2 id="t-recientes">Facturas recientes</h2>
          <Segmentado<Filtro>
            etiqueta="Filtrar facturas"
            valor={filtro}
            onCambio={setFiltro}
            opciones={[
              { valor: 'todas', nombre: 'Todas' },
              { valor: 'cobrar', nombre: 'Por cobrar' },
              { valor: 'vencida', nombre: 'Vencidas' },
              { valor: 'pagada', nombre: 'Pagadas' },
            ]}
          />
        </header>
        <FilasFacturas facturas={recientes} />
        <a href="#/facturas" className="ver-todas">
          Ver todas las facturas
        </a>
      </section>
    </div>
  );
}

export function FilasFacturas({ facturas }: { facturas: Factura[] }) {
  const { cliente } = useDatos();
  if (!facturas.length) return <p className="sin-filas">No hay facturas en este filtro.</p>;
  return (
    <ul className="filas">
      {facturas.map((f) => {
        const c = cliente(f.clienteId);
        const e = estado(f);
        const detalle =
          e === 'pagada'
            ? `Pagada ${dia(f.pagada!)}`
            : e === 'borrador'
              ? 'Sin enviar'
              : e === 'vencida'
                ? `Venció ${dia(vencimiento(f))}`
                : f.plazo === 0
                  ? 'De contado'
                  : `Vence ${dia(vencimiento(f))}`;
        return (
          <li key={f.id}>
            <a href={`#/facturas/${f.id}`} className="fila">
              <Avatar nombre={c?.nombre ?? '?'} />
              <span className="fila-principal">
                <strong>{c?.nombre ?? 'Cliente eliminado'}</strong>
                <span>
                  {f.numero} · {dia(f.emitida)}
                </span>
              </span>
              <span className="fila-detalle">{detalle}</span>
              <PildoraEstado estado={e} />
              <strong className="fila-total">{plata(totales(f.lineas).total)}</strong>
              <I.Chevron />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
