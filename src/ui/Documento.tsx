import type { Cliente, Factura, Negocio } from '../dominio/tipos';
import { diaLargo, plata, totales, vencimiento } from '../dominio/calculos';
import { formatoDocumento, formatoNit } from '../dominio/nit';

/** La factura tal como la ve el cliente. Se usa en la vista previa y al imprimir o guardar en PDF. */
export function Documento({ factura, cliente, negocio }: { factura: Factura; cliente: Cliente | undefined; negocio: Negocio }) {
  const t = totales(factura.lineas);
  return (
    <article className="documento" aria-label={`Factura ${factura.numero}`}>
      <header className="doc-cabeza">
        <div>
          <strong>{negocio.nombre}</strong>
          <span>NIT {formatoNit(negocio.nit)}</span>
          <span>
            {negocio.direccion} · {negocio.ciudad}
          </span>
        </div>
        <div className="doc-numero">
          <span>Factura electrónica de venta</span>
          <strong>{factura.numero}</strong>
          <span>{diaLargo(factura.emitida)}</span>
        </div>
      </header>

      <section className="doc-para">
        <span>Para</span>
        <strong>{cliente?.nombre ?? 'Elige un cliente'}</strong>
        {cliente && <span>{formatoDocumento(cliente.tipoDoc, cliente.documento)}</span>}
        {cliente && <span>{cliente.correo}</span>}
      </section>

      <table className="doc-tabla">
        <thead>
          <tr>
            <th scope="col">Descripción</th>
            <th scope="col">Cant.</th>
            <th scope="col">Valor</th>
          </tr>
        </thead>
        <tbody>
          {factura.lineas.length === 0 && (
            <tr>
              <td colSpan={3} className="doc-vacio">
                Agrega productos o servicios
              </td>
            </tr>
          )}
          {factura.lineas.map((l) => (
            <tr key={l.productoId}>
              <td>
                {l.nombre}
                <small>
                  {plata(l.precio)} c/u · IVA {l.iva} %
                </small>
              </td>
              <td>{l.cantidad}</td>
              <td>{plata(l.precio * l.cantidad)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="doc-totales">
        <div>
          <dt>Subtotal</dt>
          <dd>{plata(t.subtotal)}</dd>
        </div>
        {t.ivaPorTarifa[19] > 0 && (
          <div>
            <dt>IVA 19 %</dt>
            <dd>{plata(t.ivaPorTarifa[19])}</dd>
          </div>
        )}
        {t.ivaPorTarifa[5] > 0 && (
          <div>
            <dt>IVA 5 %</dt>
            <dd>{plata(t.ivaPorTarifa[5])}</dd>
          </div>
        )}
        <div className="doc-total">
          <dt>Total</dt>
          <dd>{plata(t.total)}</dd>
        </div>
      </dl>

      <footer className="doc-pie">
        <p>
          {factura.plazo === 0 ? 'Pago de contado' : `Vence el ${diaLargo(vencimiento(factura))} (${factura.plazo} días)`} · {factura.metodoPago}
        </p>
        {factura.cufe ? (
          <p className="doc-cufe">
            <span>CUFE</span> {factura.cufe}
          </p>
        ) : (
          <p className="doc-cufe">El CUFE se genera al enviar la factura.</p>
        )}
        <p>Resolución DIAN {negocio.resolucion}. Documento de demostración en ambiente de pruebas.</p>
      </footer>
    </article>
  );
}
