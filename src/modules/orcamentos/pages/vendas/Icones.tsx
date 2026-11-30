// Ícones inline (sem pedidos externos). Todos decorativos: aria-hidden.
type P = { className?: string };
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

export const IcoMic = ({ className }: P) => (
  <svg {...base} className={className}>
    <rect x="9" y="2.5" width="6" height="12" rx="3" fill="currentColor" />
    <path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22" />
  </svg>
);
export const IcoCheck = ({ className }: P) => (
  <svg {...base} strokeWidth={3.5} className={className}>
    <path d="m4.5 12.5 5 5 10-11" />
  </svg>
);
export const IcoX = ({ className }: P) => (
  <svg {...base} strokeWidth={3.5} className={className}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const IcoAviso = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M12 3 2.5 20h19L12 3Z" fill="currentColor" stroke="none" />
    <path d="M12 9.5v5M12 17.2v.1" stroke="#111315" />
  </svg>
);
export const IcoTelemovel = ({ className }: P) => (
  <svg {...base} className={className}>
    <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
    <path d="M11 18.5h2" />
  </svg>
);
export const IcoSemInstalar = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M12 4v10m0 0-4-4m4 4 4-4M5 19h14" />
    <path d="M3.5 3.5l17 17" stroke="#f97316" />
  </svg>
);
export const IcoEuro = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M17.5 6.5A7 7 0 1 0 17.5 17.5M4.5 10h10M4.5 14h10" />
  </svg>
);
export const IcoCadeado = ({ className }: P) => (
  <svg {...base} className={className}>
    <rect x="5" y="10.5" width="14" height="10" rx="2" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
  </svg>
);
export const IcoPdf = ({ className }: P) => (
  <svg
    viewBox="0 0 24 28"
    aria-hidden="true"
    focusable="false"
    className={className}
  >
    <path
      d="M2 3a2 2 0 0 1 2-2h10l8 8v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V3Z"
      fill="#e5483f"
    />
    <path d="M14 1v6a2 2 0 0 0 2 2h6" fill="#f4a09b" />
    <text
      x="12"
      y="21"
      textAnchor="middle"
      fontSize="8.5"
      fontWeight="900"
      fill="#fff"
      fontFamily="system-ui, sans-serif"
    >
      PDF
    </text>
  </svg>
);
export const IcoTiques = ({ className }: P) => (
  <svg
    viewBox="0 0 18 11"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    className={className}
  >
    <path d="m1 6 3 3L11 1.5M7 8.5l1 .9L15.5 1.5" />
  </svg>
);
export const IcoWhats = ({ className }: P) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
    className={className}
  >
    <path
      d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.2A9.5 9.5 0 1 0 12 2.5Z"
      fill="currentColor"
    />
    <path
      d="M8.6 7.4c-.6 2.100 1.600 6 5.400 7.400l1.500-1.500-2-1-1 .8c-1-.5-1.800-1.300-2.300-2.300l.8-1-1-2.400Z"
      fill="#fff"
    />
  </svg>
);
export const IcoMais = ({ className }: P) => (
  <svg {...base} strokeWidth={3.5} className={className}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const IcoCapacete = ({ className }: P) => (
  <svg
    viewBox="0 0 28 24"
    aria-hidden="true"
    focusable="false"
    className={className}
  >
    <path d="M4 17a10 10 0 0 1 20 0v1H4v-1Z" fill="#f97316" />
    <path d="M12 7.2V18h4V7.2a10 10 0 0 0-4 0Z" fill="#c2410c" />
    <rect x="1" y="18" width="26" height="3.5" rx="1.75" fill="#facc15" />
  </svg>
);
