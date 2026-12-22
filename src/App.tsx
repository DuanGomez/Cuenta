import { useEffect } from 'react';
import { ProveedorDatos } from './datos/almacen';
import { useRuta } from './ruta';
import { Marco } from './ui/Marco';
import { Inicio } from './paginas/Inicio';
import { Facturas } from './paginas/Facturas';
import { DetalleFactura } from './paginas/DetalleFactura';
import { NuevaFactura } from './paginas/NuevaFactura';
import { Ajustes, Clientes, Pagar, Productos, Reportes } from './paginas/Secciones';

const TITULOS: Record<string, string> = {
  '': 'Inicio',
  facturas: 'Facturas',
  nueva: 'Nueva factura',
  clientes: 'Clientes',
  productos: 'Productos',
  reportes: 'Reportes',
  ajustes: 'Ajustes',
  pagar: 'Pagar factura',
};

function Paginas() {
  const [seccion = '', id] = useRuta();

  useEffect(() => {
    document.title = `${TITULOS[seccion] ?? 'Cuenta'} · Cuenta`;
  }, [seccion]);

  if (seccion === 'pagar' && id) return <Pagar id={id} />;
  if (seccion === 'nueva') return <NuevaFactura key={window.location.hash} />;

  let pagina;
  if (seccion === 'facturas' && id) pagina = <DetalleFactura key={id} id={id} />;
  else if (seccion === 'facturas') pagina = <Facturas />;
  else if (seccion === 'clientes') pagina = <Clientes />;
  else if (seccion === 'productos') pagina = <Productos />;
  else if (seccion === 'reportes') pagina = <Reportes />;
  else if (seccion === 'ajustes') pagina = <Ajustes />;
  else pagina = <Inicio />;
  return <Marco seccion={seccion === 'facturas' ? 'facturas' : seccion}>{pagina}</Marco>;
}

export default function App() {
  return (
    <ProveedorDatos>
      <Paginas />
    </ProveedorDatos>
  );
}
