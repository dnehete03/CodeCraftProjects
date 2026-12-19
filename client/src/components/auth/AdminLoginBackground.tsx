/**
 * AdminLoginBackground
 * Premium animated background for the Admin Login page.
 * Theme: Dashboard, Analytics, Charts, Revenue, Management — professional dark blue
 */
export default function AdminLoginBackground() {
  return (
    <>
      {/* ── Base gradient — deep navy ── */}
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 90% 70% at 15% 20%, #060a16 0%, #040710 55%, #02040a 100%)',
        }}
      />

      {/* ── Primary glowing orbs ── */}
      <div
        className="fixed z-0 pointer-events-none"
        style={{
          top: '-15%',
          right: '-10%',
          width: '50%',
          height: '55%',
          background: 'radial-gradient(circle, hsla(210,100%,45%,0.30) 0%, transparent 70%)',
          filter: 'blur(90px)',
          animation: 'adminBlob1 20s ease-in-out infinite alternate',
        }}
      />
      <div
        className="fixed z-0 pointer-events-none"
        style={{
          bottom: '-10%',
          left: '-5%',
          width: '45%',
          height: '50%',
          background: 'radial-gradient(circle, hsla(230,90%,50%,0.25) 0%, transparent 70%)',
          filter: 'blur(80px)',
          animation: 'adminBlob2 25s ease-in-out infinite alternate',
        }}
      />
      <div
        className="fixed z-0 pointer-events-none"
        style={{
          top: '30%',
          left: '25%',
          width: '50%',
          height: '40%',
          background: 'radial-gradient(circle, hsla(200,80%,45%,0.15) 0%, transparent 70%)',
          filter: 'blur(100px)',
          animation: 'adminBlob3 30s ease-in-out infinite alternate',
        }}
      />

      {/* ── SVG Illustrations ── */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">

        {/* ─ Bar Chart (top-right) ─ */}
        <svg
          viewBox="0 0 120 100"
          className="absolute opacity-15 md:opacity-25"
          style={{
            width: 220,
            height: 180,
            top: '8%',
            right: '5%',
            animation: 'adminFloat 14s ease-in-out infinite',
          }}
        >
          {/* axes */}
          <line x1="10" y1="90" x2="110" y2="90" stroke="#60A5FA" strokeWidth="2" />
          <line x1="10" y1="10" x2="10" y2="90" stroke="#60A5FA" strokeWidth="2" />
          {/* bars */}
          <rect x="18" y="55" width="14" height="35" rx="3" fill="#3B82F6" opacity="0.6" />
          <rect x="38" y="35" width="14" height="55" rx="3" fill="#3B82F6" opacity="0.7" />
          <rect x="58" y="20" width="14" height="70" rx="3" fill="#60A5FA" opacity="0.8" />
          <rect x="78" y="40" width="14" height="50" rx="3" fill="#3B82F6" opacity="0.7" />
          <rect x="98" y="30" width="14" height="60" rx="3" fill="#60A5FA" opacity="0.65" />
        </svg>

        {/* ─ Line/Revenue Chart (bottom-right) ─ */}
        <svg
          viewBox="0 0 160 90"
          className="absolute opacity-15 md:opacity-25"
          style={{
            width: 280,
            height: 160,
            bottom: '10%',
            right: '4%',
            animation: 'adminFloat 18s ease-in-out infinite reverse',
          }}
        >
          <polyline
            points="5,75 30,55 55,60 80,30 105,40 130,15 155,22"
            fill="none"
            stroke="#34D399"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* area fill */}
          <polygon
            points="5,75 30,55 55,60 80,30 105,40 130,15 155,22 155,85 5,85"
            fill="url(#revenueGradient)"
            opacity="0.2"
          />
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34D399" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#34D399" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* dots on data points */}
          {[[5,75],[30,55],[55,60],[80,30],[105,40],[130,15],[155,22]].map(([x,y], i) => (
            <circle key={i} cx={x} cy={y} r="4" fill="#34D399" opacity="0.9" />
          ))}
        </svg>

        {/* ─ Donut / Pie chart (top-left) ─ */}
        <svg
          viewBox="0 0 100 100"
          className="absolute opacity-15 md:opacity-25"
          style={{
            width: 180,
            height: 180,
            top: '12%',
            left: '5%',
            animation: 'adminFloat 22s ease-in-out infinite',
          }}
        >
          <circle cx="50" cy="50" r="40" fill="none" stroke="#1E3A5F" strokeWidth="18" />
          {/* arc segments */}
          <circle cx="50" cy="50" r="40" fill="none" stroke="#3B82F6" strokeWidth="18"
            strokeDasharray="90 162" strokeDashoffset="0" />
          <circle cx="50" cy="50" r="40" fill="none" stroke="#60A5FA" strokeWidth="18"
            strokeDasharray="55 197" strokeDashoffset="-90" />
          <circle cx="50" cy="50" r="40" fill="none" stroke="#34D399" strokeWidth="18"
            strokeDasharray="35 217" strokeDashoffset="-145" />
          <circle cx="50" cy="50" r="22" fill="#050A14" />
          <text x="50" y="55" textAnchor="middle" fontSize="10" fill="#60A5FA" fontFamily="monospace">Stats</text>
        </svg>

        {/* ─ Grid / table layout (center-left) ─ */}
        <svg
          viewBox="0 0 150 100"
          className="absolute opacity-15 md:opacity-20"
          style={{
            width: 240,
            height: 160,
            top: '42%',
            left: '2%',
            animation: 'adminFloat 16s ease-in-out infinite reverse',
          }}
        >
          <rect x="2" y="2" width="146" height="96" rx="8" fill="none" stroke="#3B82F6" strokeWidth="1.5" />
          {/* header row */}
          <rect x="2" y="2" width="146" height="20" rx="8" fill="#1E3A5F" opacity="0.6" />
          {/* columns */}
          {[32, 62, 92, 122].map(x => (
            <line key={x} x1={x} y1="2" x2={x} y2="98" stroke="#3B82F6" strokeWidth="1" opacity="0.3" />
          ))}
          {/* rows */}
          {[22, 42, 62, 82].map(y => (
            <line key={y} x1="2" y1={y} x2="148" y2={y} stroke="#3B82F6" strokeWidth="1" opacity="0.3" />
          ))}
          {/* data cells */}
          <rect x="10" y="8" width="16" height="8" rx="2" fill="#60A5FA" opacity="0.5" />
          <rect x="40" y="8" width="18" height="8" rx="2" fill="#60A5FA" opacity="0.4" />
        </svg>

        {/* ─ Shield / Security icon (bottom-left) ─ */}
        <svg
          viewBox="0 0 80 95"
          className="absolute opacity-15 md:opacity-25"
          style={{
            width: 120,
            height: 120,
            bottom: '15%',
            left: '8%',
            animation: 'adminFloat 19s ease-in-out infinite',
          }}
        >
          <path
            d="M40 5 L75 20 L75 50 C75 72 60 87 40 90 C20 87 5 72 5 50 L5 20 Z"
            fill="none"
            stroke="#60A5FA"
            strokeWidth="3"
          />
          <polyline
            points="25,47 35,57 58,35"
            fill="none"
            stroke="#34D399"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* ─ Orders/package icon (bottom-center) ─ */}
        <svg
          viewBox="0 0 100 100"
          className="absolute opacity-15 md:opacity-20"
          style={{
            width: 160,
            height: 160,
            bottom: '5%',
            left: '40%',
            animation: 'adminFloat 24s ease-in-out infinite reverse',
          }}
        >
          <rect x="10" y="30" width="80" height="65" rx="6" fill="none" stroke="#818CF8" strokeWidth="3" />
          <polyline points="10,30 50,5 90,30" fill="none" stroke="#818CF8" strokeWidth="3" strokeLinejoin="round" />
          <line x1="50" y1="5" x2="50" y2="30" stroke="#818CF8" strokeWidth="3" />
          <line x1="10" y1="50" x2="90" y2="50" stroke="#818CF8" strokeWidth="2" opacity="0.5" />
          <line x1="35" y1="30" x2="65" y2="30" stroke="#818CF8" strokeWidth="3" opacity="0.5" />
        </svg>

        {/* ─ Grid dots ─ */}
        <svg
          viewBox="0 0 200 200"
          className="absolute opacity-10"
          style={{ top: 0, left: 0, width: '100%', height: '100%' }}
        >
          <defs>
            <pattern id="adminDots" width="28" height="28" patternUnits="userSpaceOnUse">
              <circle cx="14" cy="14" r="1.2" fill="#3B82F6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#adminDots)" />
        </svg>

        {/* ─ Horizontal scan lines (subtle) ─ */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute opacity-5"
          style={{ top: 0, left: 0, width: '100%', height: '100%' }}
        >
          <defs>
            <pattern id="scanLines" width="1" height="6" patternUnits="userSpaceOnUse">
              <line x1="0" y1="3" x2="1" y2="3" stroke="#60A5FA" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#scanLines)" />
        </svg>
      </div>

      <style>{`
        @keyframes adminBlob1 {
          0%   { transform: translate(0, 0) scale(1); }
          100% { transform: translate(-70px, 90px) scale(1.18); }
        }
        @keyframes adminBlob2 {
          0%   { transform: translate(0, 0) scale(1); }
          100% { transform: translate(80px, -70px) scale(1.15); }
        }
        @keyframes adminBlob3 {
          0%   { transform: translate(0, 0) scale(1); }
          100% { transform: translate(-40px, 60px) scale(1.12); }
        }
        @keyframes adminFloat {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-16px); }
        }
      `}</style>
    </>
  );
}
