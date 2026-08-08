import Link from 'next/link'

export default function Home() {
  return (
    <main className="relative h-screen overflow-hidden flex flex-col">
      {/* Logo bar */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-8 py-6">
        <span className="text-white font-bold text-xl tracking-tight">
          markify<span className="text-indigo-400">.</span>
        </span>
        <Link
          href="/signin"
          className="text-sm text-white/50 hover:text-white transition-colors"
        >
          Already have an account? <span className="text-white underline underline-offset-2">Sign in</span>
        </Link>
      </div>

      {/* Split panels */}
      <div className="role-panels flex h-full">
        {/* Marketer panel */}
        <div className="role-panel relative flex flex-col justify-end pb-16 px-12 md:px-20 overflow-hidden cursor-pointer group">
          {/* Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#4338ca]" />
          <div className="orb w-96 h-96 bg-indigo-500 top-10 -left-20" />
          <div className="orb w-64 h-64 bg-purple-600 bottom-20 right-10" />

          {/* Noise texture overlay */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
              backgroundSize: '200px 200px',
            }}
          />

          {/* Content */}
          <div className="relative z-10 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-xs font-medium text-indigo-200 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-300 animate-pulse" />
              3,000+ senior marketers
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-white leading-[1.05] mb-4">
              Your career,<br />
              <span className="text-indigo-300">amplified.</span>
            </h1>
            <p className="text-white/60 text-base md:text-lg max-w-sm mb-8 leading-relaxed">
              Join a curated pool of senior marketing professionals matched to roles that fit your craft.
            </p>

            <div className="flex flex-wrap gap-6 mb-10 text-sm">
              {[['28k+', 'Opportunities'], ['200+', 'Brands'], ['28 days', 'Avg. to hire']].map(([n, l]) => (
                <div key={l}>
                  <div className="text-white font-bold text-lg">{n}</div>
                  <div className="text-white/40 text-xs">{l}</div>
                </div>
              ))}
            </div>

            <Link
              href="/signup/marketer"
              className="inline-flex items-center gap-3 bg-white text-indigo-900 font-semibold px-7 py-3.5 rounded-full hover:bg-indigo-50 transition-all duration-200 hover:gap-5 group-hover:shadow-[0_0_40px_rgba(99,102,241,0.3)]"
            >
              Create marketer profile
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </Link>
          </div>

          {/* Bottom label */}
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />
        </div>

        {/* Divider */}
        <div className="hidden md:block w-px bg-white/10 flex-shrink-0 z-10" />

        {/* Hiring Manager panel */}
        <div className="role-panel relative flex flex-col justify-end pb-16 px-12 md:px-20 overflow-hidden cursor-pointer group">
          {/* Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#064e3b] via-[#065f46] to-[#047857]" />
          <div className="orb w-96 h-96 bg-teal-500 top-20 right-10" />
          <div className="orb w-64 h-64 bg-emerald-600 bottom-10 -left-10" />

          {/* Noise texture overlay */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
              backgroundSize: '200px 200px',
            }}
          />

          {/* Content */}
          <div className="relative z-10 animate-fade-in-up" style={{ animationDelay: '0.1s', opacity: 0 }}>
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-xs font-medium text-teal-200 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-300 animate-pulse" />
              AI-screened talent pool
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-white leading-[1.05] mb-4">
              Hire the marketer<br />
              <span className="text-teal-300">who moves the needle.</span>
            </h1>
            <p className="text-white/60 text-base md:text-lg max-w-sm mb-8 leading-relaxed">
              Access a curated, AI-screened pool of senior marketing talent — ready to search, filter, and shortlist.
            </p>

            <div className="flex flex-wrap gap-6 mb-10 text-sm">
              {[['Senior only', 'Qualified talent'], ['AI-screened', 'Every profile'], ['Self-serve', 'No wait time']].map(([n, l]) => (
                <div key={l}>
                  <div className="text-white font-bold text-lg">{n}</div>
                  <div className="text-white/40 text-xs">{l}</div>
                </div>
              ))}
            </div>

            <Link
              href="/signup/hiring-manager"
              className="inline-flex items-center gap-3 bg-white text-teal-900 font-semibold px-7 py-3.5 rounded-full hover:bg-teal-50 transition-all duration-200 hover:gap-5 group-hover:shadow-[0_0_40px_rgba(20,184,166,0.3)]"
            >
              Access talent pool
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile stack labels */}
      <style>{`
        @media (max-width: 767px) {
          .role-panels { flex-direction: column; }
          .role-panel { min-height: 50vh; justify-content: center; padding: 3rem 2rem; }
        }
      `}</style>
    </main>
  )
}
