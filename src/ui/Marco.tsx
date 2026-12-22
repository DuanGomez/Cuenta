import type { ReactNode } from 'react';
import { I } from './comun';
import { useDatos } from '../datos/almacen';
import { formatoNit } from '../dominio/nit';

const SECCIONES = [
  { ruta: '', nombre: 'Inicio', icono: I.Inicio },
  { ruta: 'facturas', nombre: 'Facturas', icono: I.Factura },
  { ruta: 'clientes', nombre: 'Clientes', icono: I.Clientes },
  { ruta: 'productos', nombre: 'Productos', icono: I.Productos },
  { ruta: 'reportes', nombre: 'Reportes', icono: I.Reportes },
  { ruta: 'ajustes', nombre: 'Ajustes', icono: I.Ajustes },
];

export function Marco({ seccion, children }: { seccion: string; children: ReactNode }) {
  const { datos } = useDatos();
  return (
    <div className="marco">
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <nav className="lateral" aria-label="Secciones">
        <a href="#/" className="marca">
          <I.Logo />
          <span>Cuenta</span>
        </a>
        <ul>
          {SECCIONES.map(({ ruta, nombre, icono: Icono }) => (
            <li key={ruta}>
              <a href={`#/${ruta}`} aria-current={seccion === ruta ? 'page' : undefined}>
                <Icono size={19} />
                {nombre}
              </a>
            </li>
          ))}
        </ul>
        <a href="#/ajustes" className="negocio">
          <strong>{datos.negocio.nombre}</strong>
          <span>NIT {formatoNit(datos.negocio.nit)}</span>
          <span className="dian">
            <span aria-hidden="true" /> DIAN · ambiente de pruebas
          </span>
        </a>
      </nav>

      <main id="contenido" className="contenido" tabIndex={-1}>
        {children}
      </main>

      <nav className="pestanas" aria-label="Secciones">
        {SECCIONES.filter((s) => s.ruta !== 'productos' && s.ruta !== 'ajustes').map(({ ruta, nombre, icono: Icono }) => (
          <a key={ruta} href={`#/${ruta}`} aria-current={seccion === ruta ? 'page' : undefined}>
            <Icono size={23} />
            <span>{nombre}</span>
          </a>
        ))}
        <a href="#/ajustes" aria-current={seccion === 'ajustes' || seccion === 'productos' ? 'page' : undefined}>
          <I.Ajustes size={23} />
          <span>Más</span>
        </a>
      </nav>
    </div>
  );
}
