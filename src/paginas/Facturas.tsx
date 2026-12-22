import { useMemo, useState } from 'react';
import { useDatos } from '../datos/almacen';
import { estado, plata, totales } from '../dominio/calculos';
import type { Estado } from '../dominio/tipos';
import { I, Segmentado } from '../ui/comun';
import { FilasFacturas } from './Inicio';

type Filtro = 'todas' | Estado;

export function Facturas() {
  const { datos, cliente } = useDatos();
  const [texto, setTexto] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todas');

  const lista = useMemo(() => {
    const q = texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
    return [...datos.facturas]
      .sort((a, b) => b.emitida.localeCompare(a.emitida))
      .filter((f) => filtro === 'todas' || estado(f) === filtro)
      .filter((f) => {
        if (!q) return true;
        const c = cliente(f.clienteId);
        const pajar = `${f.numero} ${c?.nombre ?? ''} ${c?.documento ?? ''}`
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase();
        return pajar.includes(q);
      });
  }, [datos.facturas, texto, filtro, cliente]);

  const suma = lista.reduce((a, f) => a + totales(f.lineas).total, 0);

  return (
    <div className="pagina">
      <header className="pagina-cabeza">
        <div>
          <h1>Facturas</h1>
          <p className="sobretitulo">
            {lista.length} {lista.length === 1 ? 'factura' : 'facturas'} · {plata(suma)}
          </p>
        </div>
        <a href="#/nueva" className="boton primario grande">
          <I.Mas size={18} /> Nueva factura
        </a>
      </header>

      <div className="barra-filtros">
        <label className="buscador">
          <I.Buscar size={18} />
          <span className="oculto">Buscar facturas</span>
          <input type="search" placeholder="Buscar por cliente, número o NIT" value={texto} onChange={(e) => setTexto(e.target.value)} />
        </label>
        <Segmentado<Filtro>
          etiqueta="Estado"
          valor={filtro}
          onCambio={setFiltro}
          opciones={[
            { valor: 'todas', nombre: 'Todas' },
            { valor: 'enviada', nombre: 'Enviadas' },
            { valor: 'vencida', nombre: 'Vencidas' },
            { valor: 'pagada', nombre: 'Pagadas' },
            { valor: 'borrador', nombre: 'Borradores' },
          ]}
        />
      </div>

      <section className="tarjeta lista-facturas" aria-label="Lista de facturas">
        <FilasFacturas facturas={lista} />
      </section>
    </div>
  );
}
