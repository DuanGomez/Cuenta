import { useEffect, useId, useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import type { Estado } from '../dominio/tipos';
import { ETIQUETA_ESTADO } from '../dominio/calculos';

type P = { size?: number };
const base = (size = 20) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
});

export const I = {
  Logo: ({ size = 32 }: P) => (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#0071e3" />
      <path d="M10 7h12v18l-3-1.8L16 25l-3-1.8L10 25z" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M13.5 12.5h5M13.5 16.5h5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  ),
  Inicio: ({ size }: P) => (
    <svg {...base(size)}>
      <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
    </svg>
  ),
  Factura: ({ size }: P) => (
    <svg {...base(size)}>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
      <path d="M9 8h6M9 12h6" />
    </svg>
  ),
  Clientes: ({ size }: P) => (
    <svg {...base(size)}>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 0 0 0-6M22 21c0-3-2-5-5-5" />
    </svg>
  ),
  Productos: ({ size }: P) => (
    <svg {...base(size)}>
      <path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10" />
    </svg>
  ),
  Reportes: ({ size }: P) => (
    <svg {...base(size)}>
      <path d="M4 20V11M10 20V5M16 20v-6M21 20H3" />
    </svg>
  ),
  Ajustes: ({ size }: P) => (
    <svg {...base(size)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
    </svg>
  ),
  Mas: ({ size }: P) => (
    <svg {...base(size)} strokeWidth={2.4}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
  Atras: ({ size }: P) => (
    <svg {...base(size)} strokeWidth={2.4}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  ),
  Chevron: ({ size = 16 }: P) => (
    <svg {...base(size)} strokeWidth={2.4}>
      <path d="M9 6l6 6-6 6" />
    </svg>
  ),
  Buscar: ({ size }: P) => (
    <svg {...base(size)}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  ),
  Check: ({ size }: P) => (
    <svg {...base(size)} strokeWidth={3}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  ),
  Cerrar: ({ size }: P) => (
    <svg {...base(size)} strokeWidth={2.4}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  ),
  Enlace: ({ size }: P) => (
    <svg {...base(size)}>
      <path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" />
    </svg>
  ),
  Descargar: ({ size }: P) => (
    <svg {...base(size)}>
      <path d="M12 4v12M7 11l5 5 5-5M5 20h14" />
    </svg>
  ),
  WhatsApp: ({ size }: P) => (
    <svg {...base(size)}>
      <path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z" />
      <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-2-1-1 .9a4 4 0 0 1-1.8-1.8l.9-1-1-2z" />
    </svg>
  ),
  Correo: ({ size }: P) => (
    <svg {...base(size)}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  ),
};

const TINTES = [
  ['#e8f0fd', '#0058b9'],
  ['#fff1e0', '#9a4d00'],
  ['#e6f4ea', '#1d6b33'],
  ['#f3e8fd', '#6e35a8'],
  ['#fde8ef', '#a3264f'],
];

export function Avatar({ nombre, grande }: { nombre: string; grande?: boolean }) {
  let h = 0;
  for (const c of nombre) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const [fondo, tinta] = TINTES[h % TINTES.length]!;
  const iniciales = nombre
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
  return (
    <span className={grande ? 'avatar grande' : 'avatar'} style={{ background: fondo, color: tinta }} aria-hidden="true">
      {iniciales}
    </span>
  );
}

export function PildoraEstado({ estado }: { estado: Estado }) {
  return <span className={`pildora ${estado}`}>{ETIQUETA_ESTADO[estado]}</span>;
}

export function Segmentado<T extends string | number>({
  opciones,
  valor,
  onCambio,
  etiqueta,
}: {
  opciones: { valor: T; nombre: string }[];
  valor: T;
  onCambio: (v: T) => void;
  etiqueta: string;
}) {
  return (
    <div className="segmentado" role="group" aria-label={etiqueta}>
      {opciones.map((o) => (
        <button key={String(o.valor)} type="button" aria-pressed={o.valor === valor} onClick={() => onCambio(o.valor)}>
          {o.nombre}
        </button>
      ))}
    </div>
  );
}

export function Interruptor({ activo, onCambio, etiqueta }: { activo: boolean; onCambio: (v: boolean) => void; etiqueta: string }) {
  return (
    <button type="button" role="switch" aria-checked={activo} aria-label={etiqueta} className="interruptor" onClick={() => onCambio(!activo)}>
      <span />
    </button>
  );
}

export function Campo({ etiqueta, ayuda, error, ...props }: InputHTMLAttributes<HTMLInputElement> & { etiqueta: string; ayuda?: string; error?: string | null }) {
  const id = useId();
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <input id={id} aria-invalid={!!error} aria-describedby={ayuda || error ? `${id}-a` : undefined} {...props} />
      {(error || ayuda) && (
        <small id={`${id}-a`} className={error ? 'error' : undefined}>
          {error ?? ayuda}
        </small>
      )}
    </div>
  );
}

/** Hoja modal (estilo iOS) con <dialog>: foco atrapado y Escape para cerrar. */
export function Hoja({ abierta, titulo, onCerrar, children }: { abierta: boolean; titulo: string; onCerrar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierta && !d.open) d.showModal();
    if (!abierta && d.open) d.close();
  }, [abierta]);
  return (
    <dialog ref={ref} className="hoja" aria-label={titulo} onClose={onCerrar} onClick={(e) => e.target === ref.current && onCerrar()}>
      <div className="hoja-contenido">
        <header>
          <h2>{titulo}</h2>
          <button type="button" className="icono-boton" onClick={onCerrar} aria-label="Cerrar">
            <I.Cerrar size={18} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

export function Vacio({ titulo, texto, children }: { titulo: string; texto: string; children?: ReactNode }) {
  return (
    <div className="vacio">
      <h3>{titulo}</h3>
      <p>{texto}</p>
      {children}
    </div>
  );
}
