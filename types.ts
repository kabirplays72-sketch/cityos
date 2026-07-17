import CitizenDashboard from './components/CitizenDashboard';

function CityOSLogo({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      className={className} 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="cityosOrangeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF8F00" />
          <stop offset="50%" stopColor="#FF6D00" />
          <stop offset="100%" stopColor="#E65100" />
        </linearGradient>
      </defs>
      
      {/* Orange Ribbon (Top & Left) */}
      <path 
        d="M 20 48 L 20 27.3 L 50 10 L 80 27.3 L 80 41.1 L 68 34.2 L 50 23.8 L 32 34.2 L 32 54.9 Z" 
        fill="url(#cityosOrangeGrad)" 
      />
      
      {/* Central Pillar */}
      <polygon 
        points="44,29 56,35.9 56,71 44,64.1" 
        fill="url(#cityosOrangeGrad)" 
      />
      
      {/* White Ribbon (Bottom & Right) */}
      <path 
        d="M 80 52 L 80 72.7 L 50 90 L 20 72.7 L 20 58.9 L 32 65.8 L 50 76.2 L 68 65.8 L 68 45.1 Z" 
        fill="#FFFFFF" 
      />
    </svg>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-[#F0F4F8] font-sans selection:bg-yellow-200 flex flex-col" id="app-root">
      
      {/* Universal Full-Width Blue Header from Version 1 */}
      <header className="bg-[#1A237E] text-white py-4 px-6 border-b-4 border-black flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" id="main-header">
        <div className="flex items-center gap-4">
          {/* Brand New High-Fidelity CityOS Logo */}
          <div className="bg-[#030712] p-1.5 rounded-lg border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] select-none shrink-0 flex items-center justify-center">
            <CityOSLogo className="w-10 h-10" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-black tracking-tight text-white font-sans flex items-center">
                <span className="text-white">City</span><span className="text-[#FF6D00]">OS</span>
              </h1>
              <span className="text-[9px] font-black uppercase bg-[#FF6D00]/25 text-[#FFA726] border border-[#FF6D00]/50 px-2 py-0.5 rounded">
                India Co-op
              </span>
            </div>
            <p className="text-xs text-slate-300 font-bold tracking-wider uppercase font-mono mt-0.5">
              Smarter City. Seamless Life. &bull; National Innovation Portal
            </p>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-[1300px] w-full mx-auto p-4 md:p-6" id="main-content">
        <CitizenDashboard />
      </main>

      {/* Full-width Black Footer from Version 1 */}
      <footer className="bg-black text-white text-center py-6 text-[10px] font-black uppercase tracking-widest font-mono border-t-4 border-black">
        CityOS &copy; 2026 &bull; Designed for the Indian National Innovation Competition
      </footer>

    </div>
  );
}

