// Geanimeerde goblet squat (SVG + SMIL), in de stijl van het concept: dikke zwarte lijnen, witte labels.
const DUR = "5.5s";
const TIMES = "0;0.2727;0.5455;0.7273;0.8636;1";
const SPLINES = "0.4 0 1 1;0 0 0.6 1;0 0 1 1;0.4 0 1 1;0 0 0.6 1";

const anim = (values: string) => (
  <animate attributeName="points" dur={DUR} repeatCount="indefinite" calcMode="spline" keyTimes={TIMES} keySplines={SPLINES} values={values} />
);

export function SquatAnimation() {
  return (
    <svg viewBox="58 4 264 258" width="100%" role="img" aria-label="Animatie goblet squat: drie tellen zakken tot de heup op kniehoogte, één tel stil, omhoog">
      <defs>
        <filter id="ps" x="-20%" y="-40%" width="140%" height="180%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#000" floodOpacity="0.12" />
        </filter>
      </defs>
      <g stroke="#E8EAEA" strokeWidth="7" fill="none">
        <path d="M40 60 L330 20" />
        <path d="M90 0 L140 260" />
        <path d="M240 0 L280 260" />
        <path d="M40 150 L330 120" />
      </g>
      <line x1="60" y1="201" x2="320" y2="201" stroke="#111415" strokeWidth="1" strokeDasharray="3 4" />
      <line x1="60" y1="250" x2="320" y2="250" stroke="#C9CDCE" strokeWidth="1.5" />
      <polyline points="187,248 222,248" fill="none" stroke="#A3A9AB" strokeWidth="8" strokeLinecap="round" />
      <polyline points="182,246 187.4,184.2 184.2,122.3" fill="none" stroke="#A3A9AB" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
        {anim("182,246 187.4,184.2 184.2,122.3;182,246 205.2,188.5 157.7,148.6;182,246 220.2,197.1 158.2,197;182,246 220.2,197.1 158.2,197;182,246 205.2,188.5 157.7,148.6;182,246 187.4,184.2 184.2,122.3")}
      </polyline>
      <polyline points="177.2,126.3 182.2,54.5" fill="none" stroke="#111415" strokeWidth="21" strokeLinecap="round">
        {anim("177.2,126.3 182.2,54.5;150.7,152.6 177.7,85.8;151.2,201 192.5,142;151.2,201 192.5,142;150.7,152.6 177.7,85.8;177.2,126.3 182.2,54.5")}
      </polyline>
      <polyline points="162,250 198,250" fill="none" stroke="#111415" strokeWidth="8" strokeLinecap="round" />
      <polyline points="175,250 180.4,188.2 177.2,126.3" fill="none" stroke="#111415" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round">
        {anim("175,250 180.4,188.2 177.2,126.3;175,250 198.2,192.5 150.7,152.6;175,250 213.2,201.1 151.2,201;175,250 213.2,201.1 151.2,201;175,250 198.2,192.5 150.7,152.6;175,250 180.4,188.2 177.2,126.3")}
      </polyline>
      <polyline points="182.2,54.5 193,101.4 208.7,76.5" fill="none" stroke="#111415" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        {anim("182.2,54.5 193,101.4 208.7,76.5;177.7,85.8 173.4,133.7 196.2,114.8;192.5,142 177.6,187.7 203.9,174.5;192.5,142 177.6,187.7 203.9,174.5;177.7,85.8 173.4,133.7 196.2,114.8;182.2,54.5 193,101.4 208.7,76.5")}
      </polyline>
      <polyline points="208,86.5 209.4,66.5" fill="none" stroke="#111415" strokeWidth="14" strokeLinecap="round">
        {anim("208,86.5 209.4,66.5;192.5,124.1 199.9,105.5;198.2,182.7 209.6,166.3;198.2,182.7 209.6,166.3;192.5,124.1 199.9,105.5;208,86.5 209.4,66.5")}
      </polyline>
      <circle cx="183.2" cy="30.5" r="13" fill="#111415">
        <animate attributeName="cx" dur={DUR} repeatCount="indefinite" calcMode="spline" keyTimes={TIMES} keySplines={SPLINES} values="183.2;183.2;201.1;201.1;183.2;183.2" />
        <animate attributeName="cy" dur={DUR} repeatCount="indefinite" calcMode="spline" keyTimes={TIMES} keySplines={SPLINES} values="30.5;62.4;119.6;119.6;62.4;30.5" />
      </circle>
      <g filter="url(#ps)">
        <rect x="244" y="190" width="70" height="22" rx="11" fill="#fff" />
        <rect x="70" y="226" width="68" height="22" rx="11" fill="#fff" />
        <rect x="220" y="64" width="100" height="22" rx="11" fill="#fff" />
      </g>
      <text x="279" y="204.5" fill="#111415" fontFamily="Inter, sans-serif" fontSize="9" textAnchor="middle">
        Heup = knie
      </text>
      <text x="104" y="240.5" fill="#111415" fontFamily="Inter, sans-serif" fontSize="9" textAnchor="middle">
        Hielen plat
      </text>
      <text x="270" y="78.5" fill="#111415" fontFamily="Inter, sans-serif" fontSize="9" textAnchor="middle">
        Gewicht tegen borst
      </text>
    </svg>
  );
}
