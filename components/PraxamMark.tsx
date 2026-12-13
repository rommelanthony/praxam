// Inline SVG defs for the PracXAM mark: an ink tile with a green cross-hair "x"
// (exam mark + clinical cross). Renders once per page; each <Logo /> references
// the shared <symbol> via <use>.
export default function PraxamMark() {
  return (
    <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <symbol id="praxam-mark" viewBox="0 0 32 32">
          <rect x="0" y="0" width="32" height="32" rx="7" fill="#16181D" />
          <path d="M16 7.5v17M7.5 16h17" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="24.5" cy="7.5" r="3.2" fill="#3FC18F" />
        </symbol>
      </defs>
    </svg>
  );
}
