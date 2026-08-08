import Link from 'next/link'

export default function HMVerify() {
  return (
    <div className="min-h-screen bg-[#080810] flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm text-center">
        <div className="w-16 h-16 rounded-2xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center mx-auto mb-6">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className="text-teal-400">
            <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-white mb-2">Check your inbox</h1>
        <p className="text-white/50 text-sm leading-relaxed mb-8">
          We&apos;ve sent a confirmation link to your work email. Click it to activate your hiring manager account.
        </p>

        <div className="bg-white/4 border border-white/10 rounded-2xl p-5 mb-8 text-left">
          <p className="text-xs text-white/40 mb-3 font-medium uppercase tracking-widest">What&apos;s next</p>
          {[
            ['Confirm your email', 'Click the verification link'],
            ['Access the talent pool', '3,000+ senior marketers, AI-screened'],
            ['Search & shortlist', 'Build your candidate list in minutes'],
          ].map(([title, desc], i) => (
            <div key={i} className="flex items-start gap-3 py-2.5 border-b border-white/6 last:border-0">
              <div className="w-5 h-5 rounded-full bg-teal-500/20 border border-teal-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-teal-400 text-[10px] font-bold">{i + 1}</span>
              </div>
              <div>
                <p className="text-sm font-medium text-white">{title}</p>
                <p className="text-xs text-white/40">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <Link href="/" className="text-sm text-white/40 hover:text-white transition-colors underline underline-offset-2">
          Back to home
        </Link>
      </div>
    </div>
  )
}
