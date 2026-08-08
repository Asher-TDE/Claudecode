'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const SPECIALISMS = [
  'Performance Marketing', 'Content Marketing', 'SEO / Organic Growth',
  'Brand Marketing', 'CRM / Lifecycle', 'Social Media',
  'Product Marketing', 'GTM / Growth', 'Marketing Analytics',
  'Field / Events', 'PR / Communications', 'Influencer Marketing',
]

const TOTAL_STEPS = 2

type FormData = {
  email: string
  password: string
  confirmPassword: string
  fullName: string
  companyName: string
  companyRole: string
  hiringFor: string[]
}

export default function HiringManagerSignup() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [form, setForm] = useState<FormData>({
    email: '', password: '', confirmPassword: '',
    fullName: '', companyName: '', companyRole: '',
    hiringFor: [],
  })

  const set = (k: keyof FormData, v: string) =>
    setForm(prev => ({ ...prev, [k]: v }))

  const toggleHiringFor = (s: string) => {
    setForm(prev => ({
      ...prev,
      hiringFor: prev.hiringFor.includes(s)
        ? prev.hiringFor.filter(x => x !== s)
        : [...prev.hiringFor, s],
    }))
  }

  const validate = () => {
    setError('')
    if (step === 1) {
      if (!form.email || !form.password || !form.confirmPassword || !form.fullName)
        return setError('All fields are required.'), false
      if (form.password.length < 8)
        return setError('Password must be at least 8 characters.'), false
      if (form.password !== form.confirmPassword)
        return setError('Passwords do not match.'), false
    }
    if (step === 2) {
      if (!form.companyName || !form.companyRole)
        return setError('Company name and your role are required.'), false
    }
    return true
  }

  const next = () => { if (validate()) setStep(s => Math.min(s + 1, TOTAL_STEPS)) }
  const back = () => setStep(s => Math.max(s - 1, 1))

  const handleSubmit = async () => {
    if (!validate()) return
    setError('')
    startTransition(async () => {
      const supabase = createClient()

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      })

      if (authError || !authData.user) {
        setError(authError?.message ?? 'Sign-up failed. Please try again.')
        return
      }

      const userId = authData.user.id

      await supabase.from('profiles').upsert({
        id: userId,
        role: 'hiring_manager',
        full_name: form.fullName,
        email: form.email,
      })

      await supabase.from('hiring_manager_profiles').upsert({
        id: userId,
        company_name: form.companyName,
        company_role: form.companyRole,
        hiring_for: form.hiringFor,
      })

      router.push('/signup/hiring-manager/verify')
    })
  }

  const progress = step === 1 ? 50 : 100

  return (
    <div className="min-h-screen bg-[#080810] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-6">
        <Link href="/" className="text-white font-bold text-xl tracking-tight">
          markify<span className="text-teal-400">.</span>
        </Link>
        <span className="text-white/40 text-sm">Step {step} of {TOTAL_STEPS}</span>
      </div>

      {/* Progress */}
      <div className="px-8 mb-1">
        <div className="h-0.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 progress-fill rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 px-8 pt-3 pb-8">
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i + 1 < step ? 'bg-teal-500 w-6' :
              i + 1 === step ? 'bg-teal-400 w-8' :
              'bg-white/15 w-4'
            }`}
          />
        ))}
      </div>

      {/* Form */}
      <div className="flex-1 flex items-start justify-center px-4 pb-16">
        <div className="w-full max-w-md">
          <div key={step} className="step-enter">
            {step === 1 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">Create your account</h2>
                <p className="text-white/45 text-sm mb-8">Get access to our curated senior marketer pool.</p>
                <div className="space-y-5">
                  <TField label="Full name" value={form.fullName} onChange={v => set('fullName', v)} placeholder="Your full name" />
                  <TField label="Work email" type="email" value={form.email} onChange={v => set('email', v)} placeholder="you@company.com" />
                  <TField label="Password" type="password" value={form.password} onChange={v => set('password', v)} placeholder="Min. 8 characters" />
                  <TField label="Confirm password" type="password" value={form.confirmPassword} onChange={v => set('confirmPassword', v)} placeholder="Repeat password" />
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">About your company</h2>
                <p className="text-white/45 text-sm mb-8">Help us tailor your talent search.</p>
                <div className="space-y-5">
                  <TField label="Company name" value={form.companyName} onChange={v => set('companyName', v)} placeholder="e.g. Acme Corp" />
                  <TField label="Your role" value={form.companyRole} onChange={v => set('companyRole', v)} placeholder="e.g. Head of Talent, CMO, Founder" />

                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-3">
                      Typically hiring for <span className="text-white/30 font-normal">(select all that apply)</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {SPECIALISMS.map(s => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => toggleHiringFor(s)}
                          className={`px-3.5 py-2 rounded-full text-sm border font-medium transition-all duration-150 ${
                            form.hiringFor.includes(s)
                              ? 'bg-teal-500/20 border-teal-500/60 text-teal-300'
                              : 'bg-white/4 border-white/12 text-white/50 hover:border-white/30 hover:text-white/80'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="mt-4 flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-300">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 1a7 7 0 110 14A7 7 0 018 1zm0 3a.75.75 0 00-.75.75v3.5a.75.75 0 001.5 0v-3.5A.75.75 0 008 4zm0 7.5a.75.75 0 100-1.5.75.75 0 000 1.5z"/>
              </svg>
              {error}
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            {step > 1 ? (
              <button onClick={back} className="flex items-center gap-2 text-white/40 hover:text-white text-sm transition-colors">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path d="M13 8H3M7 4L3 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Back
              </button>
            ) : (
              <Link href="/" className="flex items-center gap-2 text-white/40 hover:text-white text-sm transition-colors">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path d="M13 8H3M7 4L3 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Back
              </Link>
            )}

            {step < TOTAL_STEPS ? (
              <button
                onClick={next}
                className="flex items-center gap-2 bg-teal-600 hover:bg-teal-500 text-white font-semibold px-6 py-2.5 rounded-full transition-all duration-150"
              >
                Continue
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isPending}
                className="flex items-center gap-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-semibold px-6 py-2.5 rounded-full transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending ? 'Setting up access…' : 'Access talent pool'}
                {!isPending && (
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </button>
            )}
          </div>

          <p className="text-center text-white/30 text-xs mt-8">
            Already have an account?{' '}
            <Link href="/signin" className="text-teal-400 hover:text-teal-300 underline underline-offset-2">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

function TField({ label, value, onChange, placeholder, type = 'text' }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: string
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-white/70 mb-2">{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 input-field-teal transition-all focus:border-teal-500/50"
      />
    </div>
  )
}
