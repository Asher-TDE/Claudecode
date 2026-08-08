import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function HMDashboard() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, hiring_manager_profiles(*)')
    .eq('id', user.id)
    .single()

  const hm = profile?.hiring_manager_profiles

  return (
    <div className="min-h-screen bg-[#080810]">
      {/* Nav */}
      <nav className="border-b border-white/8 px-8 py-5 flex items-center justify-between">
        <span className="text-white font-bold text-xl tracking-tight">
          markify<span className="text-teal-400">.</span>
        </span>
        <form action="/auth/signout" method="post">
          <button className="text-sm text-white/40 hover:text-white transition-colors">Sign out</button>
        </form>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Welcome */}
        <div className="mb-10">
          <p className="text-teal-400 text-sm font-medium mb-1">Hiring manager dashboard</p>
          <h1 className="text-3xl font-bold text-white">
            Welcome, {profile?.full_name?.split(' ')[0] ?? 'there'}.
          </h1>
          {hm?.company_name && (
            <p className="text-white/40 text-sm mt-1">{hm.company_name} · {hm.company_role}</p>
          )}
        </div>

        {/* Access card */}
        <div className="bg-teal-500/8 border border-teal-500/20 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 border border-teal-500/30 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-teal-400">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h2 className="text-white font-semibold">Talent pool access</h2>
          </div>
          <p className="text-white/50 text-sm leading-relaxed">
            Your account is active. The full search and filtering dashboard is coming soon —
            you&apos;ll be able to search 3,000+ AI-screened senior marketers, filter by specialism,
            years of experience, and location, and build shortlists for client briefs.
          </p>
        </div>

        {/* What you're hiring for */}
        {hm?.hiring_for?.length > 0 && (
          <div className="bg-white/4 border border-white/10 rounded-2xl p-6">
            <p className="text-white/40 text-xs font-medium uppercase tracking-widest mb-4">Hiring for</p>
            <div className="flex flex-wrap gap-2">
              {hm.hiring_for.map((s: string) => (
                <span key={s} className="px-3 py-1.5 bg-teal-500/15 border border-teal-500/30 rounded-full text-teal-300 text-sm">
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
