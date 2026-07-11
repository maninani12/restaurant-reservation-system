// Original line-art illustration of a table setting (plate, crossed cutlery,
// wine glass, candle) — drawn in code so there's no dependency on external
// stock photography and no copyright concern.
const TableSettingArt = ({ stroke = '#C9A227', opacity = 1 }) => (
  <svg viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity }}>
    <circle cx="180" cy="220" r="110" stroke={stroke} strokeWidth="1.4" opacity="0.5" />
    <circle cx="180" cy="220" r="80" stroke={stroke} strokeWidth="1.4" />
    {/* fork */}
    <g stroke={stroke} strokeWidth="2" strokeLinecap="round">
      <line x1="95" y1="150" x2="95" y2="300" />
      <line x1="88" y1="150" x2="88" y2="180" />
      <line x1="95" y1="150" x2="95" y2="180" />
      <line x1="102" y1="150" x2="102" y2="180" />
    </g>
    {/* knife */}
    <g stroke={stroke} strokeWidth="2" strokeLinecap="round">
      <line x1="265" y1="150" x2="265" y2="300" />
      <path d="M260 150 L270 150 L266 190 L260 190 Z" fill={stroke} stroke="none" />
    </g>
    {/* wine glass, upper right */}
    <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" transform="translate(240,40)">
      <path d="M0 0 C0 22 30 22 30 0" />
      <line x1="15" y1="18" x2="15" y2="55" />
      <line x1="4" y1="58" x2="26" y2="58" />
      <line x1="0" y1="0" x2="30" y2="0" />
    </g>
    {/* candle flame accent, upper left */}
    <g transform="translate(70,50)">
      <line x1="0" y1="10" x2="0" y2="60" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
      <path d="M0 -8 C6 0 4 8 0 10 C-4 8 -6 0 0 -8 Z" fill={stroke} />
    </g>
  </svg>
);

export default TableSettingArt;
