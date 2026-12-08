/**
 * Continuously Animated Architectural Spatial Map & Floor-Plan SVG
 * Features:
 *  - Continuous sweeping golden CAD laser scanner line
 *  - Infinite flowing spatial circulation path (animated stroke-dashoffset)
 *  - Pulsing architectural radar beacons at room anchors
 *  - Continuously rotating compass degree ring
 *  - Animated doorway swing arcs & structural callouts
 */
export function ArchitecturalBlueprintArt({
  className = '',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 460 275"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cadLaserGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#C5A059" stopOpacity="0" />
          <stop offset="25%" stopColor="#E5C17B" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#FFF3D1" stopOpacity="0.95" />
          <stop offset="75%" stopColor="#E5C17B" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#C5A059" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="cadLaserGlow" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#C5A059" stopOpacity="0" />
          <stop offset="50%" stopColor="#C5A059" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#C5A059" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Subtle Sub-Grid Inside Map */}
      <g stroke="#C5A059" strokeOpacity="0.08" strokeWidth="0.6">
        <line x1="36" y1="80" x2="414" y2="80" />
        <line x1="36" y1="120" x2="414" y2="120" />
        <line x1="36" y1="160" x2="414" y2="160" />
        <line x1="36" y1="200" x2="414" y2="200" />
        <line x1="110" y1="40" x2="110" y2="245" />
        <line x1="185" y1="40" x2="185" y2="245" />
        <line x1="260" y1="40" x2="260" y2="245" />
        <line x1="335" y1="40" x2="335" y2="245" />
      </g>

      {/* Dimension Span Header */}
      <g stroke="#C5A059" strokeOpacity="0.55" strokeWidth="0.8">
        <line x1="36" y1="20" x2="414" y2="20" />
        <line x1="36" y1="14" x2="36" y2="26" />
        <line x1="414" y1="14" x2="414" y2="26" />
        <text
          x="225"
          y="15"
          fill="#E5C17B"
          fillOpacity="0.9"
          fontSize="7.5"
          textAnchor="middle"
          letterSpacing="2"
          fontFamily="monospace"
        >
          RAWAT STUDIO DESIGN • LIVE SPATIAL PLAN (42&apos;-6&quot; × 28&apos;-0&quot;)
        </text>
      </g>

      {/* Outer Architectural Structural Walls */}
      <path
        d="M36 38 H414 V246 H250 V218 H36 Z"
        stroke="#C5A059"
        strokeWidth="2.2"
      />
      <path
        d="M41 43 H409 V241 H255 V213 H41 Z"
        stroke="#C5A059"
        strokeOpacity="0.42"
        strokeWidth="0.85"
      />

      {/* Interior Partition Walls */}
      <path
        d="M185 38 V146 M185 180 V218 M185 123 H312 M312 38 V176 M36 136 H148"
        stroke="#E5D3A8"
        strokeWidth="1.5"
        strokeOpacity="0.8"
      />

      {/* CONTINUOUS FLOWING CIRCULATION & AXIS PATH (Always Moving!) */}
      <path
        d="M110 92 H166 V164 H252 V92 H362 V208 H290"
        stroke="#E5C17B"
        strokeWidth="1.35"
        strokeDasharray="6 6"
        strokeOpacity="0.85"
        className="animate-cad-flow"
      />

      {/* Doorway Swing Arcs (Animated Dash Flow) */}
      <path
        d="M148 136 A36 36 0 0 1 184 172"
        stroke="#C5A059"
        strokeWidth="1.1"
        strokeDasharray="3 3"
        className="animate-cad-flow"
      />
      <line x1="148" y1="136" x2="148" y2="172" stroke="#C5A059" strokeWidth="1.2" />

      <path
        d="M312 176 A36 36 0 0 0 348 212"
        stroke="#C5A059"
        strokeWidth="1.1"
        strokeDasharray="3 3"
        className="animate-cad-flow"
      />
      <line x1="312" y1="176" x2="348" y2="176" stroke="#C5A059" strokeWidth="1.2" />

      {/* Staircase Treads Block */}
      <g stroke="#C5A059" strokeOpacity="0.6" strokeWidth="0.9">
        <rect x="332" y="54" width="60" height="84" />
        <line x1="332" y1="68" x2="392" y2="68" />
        <line x1="332" y1="82" x2="392" y2="82" />
        <line x1="332" y1="96" x2="392" y2="96" />
        <line x1="332" y1="110" x2="392" y2="110" />
        <line x1="332" y1="124" x2="392" y2="124" />
        <line
          x1="362"
          y1="58"
          x2="362"
          y2="134"
          stroke="#E5C17B"
          strokeDasharray="3 3"
          className="animate-cad-flow"
        />
      </g>

      {/* Living Lounge Interior Furniture Layout */}
      <g stroke="#E5D3A8" strokeOpacity="0.58" strokeWidth="1">
        <rect x="60" y="58" width="98" height="54" rx="2" strokeDasharray="4 2" />
        <rect x="70" y="64" width="78" height="15" rx="2" />
        <rect x="70" y="83" width="15" height="22" rx="2" />
        <rect x="94" y="87" width="40" height="16" rx="1" stroke="#C5A059" />
      </g>

      {/* Atrium Dining Suite */}
      <g stroke="#E5D3A8" strokeOpacity="0.55" strokeWidth="1">
        <rect x="212" y="60" width="72" height="38" rx="2" />
        <circle cx="226" cy="53" r="3.5" />
        <circle cx="248" cy="53" r="3.5" />
        <circle cx="270" cy="53" r="3.5" />
        <circle cx="226" cy="105" r="3.5" />
        <circle cx="248" cy="105" r="3.5" />
        <circle cx="270" cy="105" r="3.5" />
      </g>

      {/* Master Suite Layout */}
      <g stroke="#E5D3A8" strokeOpacity="0.5" strokeWidth="1">
        <rect x="62" y="152" width="66" height="46" rx="2" />
        <rect x="68" y="156" width="22" height="11" rx="1" />
        <rect x="98" y="156" width="22" height="11" rx="1" />
      </g>

      {/* Room Zone Labels */}
      <g fill="#E5D3A8" fillOpacity="0.78" fontFamily="monospace" fontSize="7.5" letterSpacing="1.4">
        <text x="66" y="126">LIVING LOUNGE</text>
        <text x="206" y="164">ATRIUM DINING</text>
        <text x="62" y="208">MASTER SUITE</text>
        <text x="278" y="232">TERRACE DECK</text>
      </g>

      {/* PULSING SPATIAL RADAR NODES (Continuous Sonar Rings!) */}
      <g>
        {/* Node 1: Living Lounge */}
        <circle
          cx="114"
          cy="95"
          r="5"
          stroke="#E5C17B"
          strokeWidth="1"
          className="animate-radar-ping"
        />
        <circle cx="114" cy="95" r="2.8" fill="#E5C17B" />

        {/* Node 2: Atrium Center */}
        <circle
          cx="248"
          cy="144"
          r="5"
          stroke="#34D399"
          strokeWidth="1"
          className="animate-radar-ping"
          style={{ animationDelay: '0.8s' }}
        />
        <circle cx="248" cy="144" r="2.8" fill="#34D399" />

        {/* Node 3: Terrace Axis */}
        <circle
          cx="348"
          cy="208"
          r="5"
          stroke="#E5C17B"
          strokeWidth="1"
          className="animate-radar-ping"
          style={{ animationDelay: '1.6s' }}
        />
        <circle cx="348" cy="208" r="2.8" fill="#E5C17B" />
      </g>

      {/* CONTINUOUSLY ROTATING COMPASS ROSE */}
      <g transform="translate(432, 248)">
        <circle
          cx="0"
          cy="0"
          r="16"
          stroke="#C5A059"
          strokeOpacity="0.7"
          strokeWidth="1"
          strokeDasharray="4 3"
          className="animate-compass-ring"
        />
        <circle cx="0" cy="0" r="11" stroke="#C5A059" strokeOpacity="0.35" strokeWidth="0.7" />
        <path d="M0 -9 L3 2 L0 -0.5 L-3 2 Z" fill="#E5C17B" />
        <text
          x="0"
          y="8.5"
          fill="#E5C17B"
          fontSize="6"
          fontFamily="monospace"
          textAnchor="middle"
        >
          N
        </text>
      </g>

      {/* CONTINUOUS SWEEPING GOLDEN CAD LASER SCANLINE */}
      <g className="animate-cad-scan-y">
        <rect x="36" y="-12" width="378" height="24" fill="url(#cadLaserGlow)" />
        <line
          x1="36"
          y1="0"
          x2="414"
          y2="0"
          stroke="url(#cadLaserGrad)"
          strokeWidth="1.6"
        />
      </g>
    </svg>
  );
}
