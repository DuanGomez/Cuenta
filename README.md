<div align="center">

# Cuenta · facturación simple

**Facturar en Colombia sin enredos:** eliges el cliente, agregas lo que vendiste y envías. Cuenta calcula el IVA, genera el CUFE y te avisa quién te debe.

[**Abrir Cuenta →**](https://duangomez.github.io/Cuenta/)

<a href="https://duangomez.github.io/Cuenta/"><img src="./docs/inicio.webp" alt="Inicio de Cuenta: lo que te deben, lo cobrado y lo vencido, con las facturas recientes" width="100%" /></a>

</div>

## Qué hace

- **Factura en 3 pasos** — Cliente → Productos → Revisar y enviar, con una vista previa en vivo de cómo la verá el cliente.
- **IVA bien hecho** — tarifas de 19 %, 5 % y exento por producto; subtotal, IVA por tarifa y total.
- **CUFE** — el código único de la factura electrónica se calcula con SHA-384 en el mismo orden del anexo técnico de la DIAN (en ambiente de pruebas: no se envía nada a la DIAN).
- **NIT con dígito de verificación** — se calcula con el algoritmo de módulo 11 de la DIAN mientras escribes.
- **Estados claros** — borrador, enviada, vencida y pagada, con la línea de tiempo de cada factura.
- **Cobrar** — enlace de pago para el cliente, envío por WhatsApp o correo, recordatorio si se vence y "Ya me pagó".
- **PDF** — la factura sale lista para imprimir o guardar en PDF.
- **Clientes, productos y reportes** — lo facturado y cobrado de los últimos 6 meses, el IVA del mes, tus mejores clientes y en cuántos días te pagan.
- **En el celular** — pestañas abajo, botón flotante y hojas tipo iOS.

<table>
  <tr>
    <td width="65%"><img src="./docs/nueva.webp" alt="Nueva factura: paso de productos con la vista previa al lado" /></td>
    <td width="35%"><img src="./docs/movil.webp" alt="Cuenta en el celular" /></td>
  </tr>
</table>

## Cómo está hecho

- **React 19 + TypeScript estricto + Vite**, sin librerías de UI: componentes propios con estilo tipo Apple.
- **Dominio separado de la interfaz** (`src/dominio`): totales, estados, NIT y CUFE son funciones puras con pruebas en Vitest.
- **Estado con `useReducer` + Context**, guardado en `localStorage` (cada visitante tiene sus propios datos de ejemplo).
- **Accesible**: navegación con teclado, hojas con `<dialog>`, interruptores con `role="switch"`, textos con buen contraste.
- **GitHub Actions** corre las pruebas y despliega en GitHub Pages en cada cambio.

```bash
npm install
npm run dev     # http://localhost:5173/Cuenta/
npm test
npm run build
```

> Es un proyecto de portafolio: los negocios y clientes son de ejemplo (los correos usan el dominio reservado `example.com`) y la validación con la DIAN es simulada. Para facturar de verdad se necesita un proveedor tecnológico autorizado por la DIAN.

---

Hecho por [Duan Gómez](https://duangomez.pages.dev) en Medellín.
