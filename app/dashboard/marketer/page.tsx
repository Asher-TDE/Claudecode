import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function MarketerDashboard() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, marketer_profiles(*)')
    .eq('id', user.id)
    .single()

  const mp = profile?.marketer_profiles

  return (
    <div className="min-h-screen bg-[#080810]">
      {/* Nav */}
      <nav className="border-b border-white/8 px-8 py-5 flex items-center justify-between">
        <span className="text-white font-bold text-xl tracking-tight">
          markify<span className="text-indigo-400">.</span>
        </span>
        <form action="/auth/signout" method="post">
          <button className="text-sm text-white/40 hover:text-white transition-colors">Sign out</button>
        </form>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Welcome */}
        <div className="mb-10">
          <p className="text-indigo-400 text-sm font-medium mb-1">Marketer dashboard</p>
          <h1 className="text-3xl font-bold text-white">
            Welcome back, {profile?.full_name?.split(' ')[0] ?? 'there'}.
          </h1>
        </div>

        {/* Profile card */}
        <div className="bg-white/4 border border-white/10 rounded-2xl p-6 mb-6">
          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 className="text-lg font-semibold text-white">{profile?.full_name}</h2>
              <p className="text-white/50 text-sm">{mp?.current_role ?? '—'}</p>
              {profile?.city && <p className="text-white/30 text-xs mt-0.5">{profile.city}</p>}
            </div>
            <div className="bg-indigo-500/15 border border-indigo-500/30 rounded-xl px-3 py-1.5 text-center">
              <p className="text-indigo-300 font-bold text-xl">{mp?.seniority_score ?? '—'}</p>
              <p className="text-indigo-400/60 text-[10px]">score</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-5">
            <Stat label="Primary specialism" value={mp?.primary_specialism ?? '—'} />
            <Stat label="Secondary specialism" value={mp?.secondary_specialism ?? '—'} />
          </div>

          {mp?.linkedin_url && (
            <a
              href={mp.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
              View LinkedIn profile
            </a>
          )}
        </div>

        {/* Status banner */}
        <div className="bg-indigo-500/8 border border-indigo-500/20 rounded-2xl p-5 flex items-start gap-4">
          <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse mt-1.5 flex-shrink-0" />
          <div>
            <p className="text-white font-medium text-sm mb-1">Your profile is live</p>
            <p className="text-white/40 text-sm">Hiring managers with access can discover and shortlist your profile. Keep your LinkedIn URL up to date for best results.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white/3 rounded-xl px-4 py-3">
      <p className="text-white/40 text-xs mb-1">{label}</p>
      <p className="text-white text-sm font-medium">{value}</p>
    </div>
  )
}
