/**
 * GuestLoginBackground
 * Premium animated background for the Guest / Public Login page.
 * Theme: CodeCraft Projects Marketplace — Code, AI, Dev tools
 * Uses only CSS + inline SVG — zero external images.
 */
export default function GuestLoginBackground() {
  return (
    <>
      {/* ── Base gradient canvas ── */}
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 20% 10%, #0a0d1a 0%, #060913 50%, #04060c 100%)',
        }}
      />

      {/* ── Animated gradient blobs ── */}
      <div
        className="fixed z-0 pointer-events-none"
        style={{
          top: '-10%',
          left: '-10%',
          width: '55%',
          height: '55%',
          background:
            'radial-gradient(circle, hsla(262,90%,55%,0.35) 0%, transparent 70%)',
          filter: 'blur(80px)',
          animation: 'blobDrift1 18s ease-in-out infinite alternate',
        }}
      />
      <div
        className="fixed z-0 pointer-events-none"
        style={{
          bottom: '-5%',
          right: '-10%',
          width: '50%',
          height: '50%',
          background:
            'radial-gradient(circle, hsla(210,90%,55%,0.30) 0%, transparent 70%)',
          filter: 'blur(90px)',
          animation: 'blobDrift2 22s ease-in-out infinite alternate',
        }}
      />
      <div
        className="fixed z-0 pointer-events-none"
        style={{
          top: '40%',
          left: '30%',
          width: '40%',
          height: '40%',
          background:
            'radial-gradient(circle, hsla(280,80%,50%,0.20) 0%, transparent 70%)',
          filter: 'blur(100px)',
          animation: 'blobDrift3 26s ease-in-out infinite alternate',
        }}
      />

      {/* ── Noise/grain texture overlay ── */}
      <div
        className="fixed inset-0 z-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
          backgroundRepeat: 'repeat',
          backgroundSize: '180px',
        }}
      />

      {/* ── Floating SVG Illustrations ── */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">

        {/* ─ React Logo (top-right) ─ */}
        <svg
          viewBox="0 0 100 100"
          className="absolute opacity-15 md:opacity-25"
          style={{
            width: 180,
            height: 180,
            top: '8%',
            right: '6%',
            animation: 'floatSlow 12s ease-in-out infinite',
          }}
        >
          <g transform="translate(50,50)">
            <ellipse rx="45" ry="18" fill="none" stroke="#61DAFB" strokeWidth="3" transform="rotate(0)" />
            <ellipse rx="45" ry="18" fill="none" stroke="#61DAFB" strokeWidth="3" transform="rotate(60)" />
            <ellipse rx="45" ry="18" fill="none" stroke="#61DAFB" strokeWidth="3" transform="rotate(120)" />
            <circle r="5" fill="#61DAFB" />
          </g>
        </svg>

        {/* ─ Node.js hexagon (bottom-left) ─ */}
        <svg
          viewBox="0 0 100 115"
          className="absolute opacity-15 md:opacity-20"
          style={{
            width: 140,
            height: 140,
            bottom: '12%',
            left: '4%',
            animation: 'floatSlow 15s ease-in-out infinite reverse',
          }}
        >
          <polygon
            points="50,5 95,27 95,88 50,110 5,88 5,27"
            fill="none"
            stroke="#68A063"
            strokeWidth="3"
          />
          <text x="50" y="68" textAnchor="middle" fontSize="22" fill="#68A063" fontFamily="monospace" fontWeight="bold">N</text>
        </svg>

        {/* ─ MongoDB leaf (top-left corner) ─ */}
        <svg
          viewBox="0 0 80 120"
          className="absolute opacity-15 md:opacity-25"
          style={{
            width: 100,
            height: 100,
            top: '18%',
            left: '8%',
            animation: 'floatSlow 10s ease-in-out infinite',
          }}
        >
          <path
            d="M40 5 C40 5 70 30 70 60 C70 90 40 115 40 115 C40 115 10 90 10 60 C10 30 40 5 40 5Z"
            fill="none"
            stroke="#4FAB37"
            strokeWidth="3"
          />
          <line x1="40" y1="60" x2="40" y2="115" stroke="#4FAB37" strokeWidth="2" />
        </svg>

        {/* ─ Code bracket symbol (center-left) ─ */}
        <svg
          viewBox="0 0 100 80"
          className="absolute opacity-15 md:opacity-20"
          style={{
            width: 200,
            height: 160,
            top: '38%',
            left: '2%',
            animation: 'floatSlow 17s ease-in-out infinite',
          }}
        >
          <text x="8" y="65" fontSize="80" fontFamily="monospace" fill="#818CF8" fontWeight="bold">{'<>'}</text>
        </svg>

        {/* ─ API text badge (bottom-right) ─ */}
        <svg
          viewBox="0 0 120 50"
          className="absolute opacity-15 md:opacity-20"
          style={{
            width: 160,
            height: 70,
            bottom: '18%',
            right: '5%',
            animation: 'floatSlow 14s ease-in-out infinite reverse',
          }}
        >
          <rect x="2" y="2" width="116" height="46" rx="10" fill="none" stroke="#818CF8" strokeWidth="2.5" />
          <text x="60" y="34" textAnchor="middle" fontSize="22" fill="#818CF8" fontFamily="monospace" fontWeight="bold">API</text>
        </svg>

        {/* ─ Cloud SVG (top-center) ─ */}
        <svg
          viewBox="0 0 100 70"
          className="absolute opacity-10 md:opacity-15"
          style={{
            width: 200,
            height: 140,
            top: '5%',
            left: '38%',
            animation: 'floatSlow 20s ease-in-out infinite',
          }}
        >
          <ellipse cx="50" cy="50" rx="40" ry="20" fill="none" stroke="#7DD3FC" strokeWidth="3" />
          <ellipse cx="35" cy="40" rx="22" ry="18" fill="none" stroke="#7DD3FC" strokeWidth="3" />
          <ellipse cx="62" cy="38" rx="25" ry="20" fill="none" stroke="#7DD3FC" strokeWidth="3" />
        </svg>

        {/* ─ Laptop outline (right center) ─ */}
        <svg
          viewBox="0 0 120 90"
          className="absolute opacity-15 md:opacity-20"
          style={{
            width: 220,
            height: 165,
            top: '38%',
            right: '3%',
            animation: 'floatSlow 13s ease-in-out infinite',
          }}
        >
          <rect x="10" y="5" width="100" height="65" rx="6" fill="none" stroke="#A78BFA" strokeWidth="3" />
          <line x1="10" y1="70" x2="110" y2="70" stroke="#A78BFA" strokeWidth="3" />
          <rect x="2" y="70" width="116" height="8" rx="4" fill="none" stroke="#A78BFA" strokeWidth="2.5" />
          <rect x="42" y="73" width="36" height="3" rx="1.5" fill="#A78BFA" opacity="0.4" />
          {/* screen content lines */}
          <line x1="22" y1="22" x2="65" y2="22" stroke="#A78BFA" strokeWidth="2" opacity="0.5" />
          <line x1="22" y1="32" x2="78" y2="32" stroke="#A78BFA" strokeWidth="2" opacity="0.5" />
          <line x1="22" y1="42" x2="55" y2="42" stroke="#A78BFA" strokeWidth="2" opacity="0.5" />
        </svg>

        {/* ─ AI brain nodes (bottom-center) ─ */}
        <svg
          viewBox="0 0 120 100"
          className="absolute opacity-15 md:opacity-20"
          style={{
            width: 180,
            height: 150,
            bottom: '6%',
            left: '35%',
            animation: 'floatSlow 16s ease-in-out infinite reverse',
          }}
        >
          {/* nodes */}
          <circle cx="60" cy="50" r="8" fill="none" stroke="#F472B6" strokeWidth="2.5" />
          <circle cx="20" cy="25" r="5" fill="none" stroke="#F472B6" strokeWidth="2" />
          <circle cx="100" cy="25" r="5" fill="none" stroke="#F472B6" strokeWidth="2" />
          <circle cx="15" cy="70" r="5" fill="none" stroke="#F472B6" strokeWidth="2" />
          <circle cx="105" cy="70" r="5" fill="none" stroke="#F472B6" strokeWidth="2" />
          <circle cx="45" cy="88" r="5" fill="none" stroke="#F472B6" strokeWidth="2" />
          <circle cx="75" cy="88" r="5" fill="none" stroke="#F472B6" strokeWidth="2" />
          {/* edges */}
          <line x1="60" y1="50" x2="20" y2="25" stroke="#F472B6" strokeWidth="1.5" opacity="0.6" />
          <line x1="60" y1="50" x2="100" y2="25" stroke="#F472B6" strokeWidth="1.5" opacity="0.6" />
          <line x1="60" y1="50" x2="15" y2="70" stroke="#F472B6" strokeWidth="1.5" opacity="0.6" />
          <line x1="60" y1="50" x2="105" y2="70" stroke="#F472B6" strokeWidth="1.5" opacity="0.6" />
          <line x1="60" y1="50" x2="45" y2="88" stroke="#F472B6" strokeWidth="1.5" opacity="0.6" />
          <line x1="60" y1="50" x2="75" y2="88" stroke="#F472B6" strokeWidth="1.5" opacity="0.6" />
        </svg>

        {/* ─ Grid dots pattern ─ */}
        <svg
          viewBox="0 0 200 200"
          className="absolute opacity-10"
          style={{ top: 0, left: 0, width: '100%', height: '100%' }}
        >
          <defs>
            <pattern id="dotGrid" width="30" height="30" patternUnits="userSpaceOnUse">
              <circle cx="15" cy="15" r="1.5" fill="#818CF8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dotGrid)" />
        </svg>
      </div>

      {/* ── CSS keyframes injected via style tag ── */}
      <style>{`
        @keyframes blobDrift1 {
          0%   { transform: translate(0, 0) scale(1); }
          100% { transform: translate(60px, 80px) scale(1.15); }
        }
        @keyframes blobDrift2 {
          0%   { transform: translate(0, 0) scale(1); }
          100% { transform: translate(-70px, -60px) scale(1.2); }
        }
        @keyframes blobDrift3 {
          0%   { transform: translate(0, 0) scale(1); }
          100% { transform: translate(40px, -50px) scale(1.1); }
        }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50%       { transform: translateY(-20px) rotate(3deg); }
        }
      `}</style>
    </>
  );
}
