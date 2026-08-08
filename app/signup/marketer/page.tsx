'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const SPECIALISMS = [
  'Performance Marketing',
  'Content Marketing',
  'SEO / Organic Growth',
  'Brand Marketing',
  'CRM / Lifecycle',
  'Social Media',
  'Product Marketing',
  'GTM / Growth',
  'Marketing Analytics',
  'Field / Events',
  'PR / Communications',
  'Influencer Marketing',
]

const YOE_LABELS: Record<number, string> = {
  1: '< 1 year', 2: '1–2 years', 3: '3–4 years', 4: '5–6 years',
  5: '7–9 years', 6: '10–14 years', 7: '15+ years',
}

type FormData = {
  email: string
  password: string
  confirmPassword: string
  fullName: string
  currentRole: string
  city: string
  yoeIndex: number
  primarySpecialism: string
  secondarySpecialism: string
  linkedinUrl: string
  bio: string
}

const TOTAL_STEPS = 4

export default function MarketerSignup() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [form, setForm] = useState<FormData>({
    email: '', password: '', confirmPassword: '',
    fullName: '', currentRole: '', city: '',
    yoeIndex: 4,
    primarySpecialism: '', secondarySpecialism: '',
    linkedinUrl: '', bio: '',
  })

  const set = (k: keyof FormData, v: string | number) =>
    setForm(prev => ({ ...prev, [k]: v }))

  const toggleSpecialism = (s: string) => {
    if (form.primarySpecialism === s) return set('primarySpecialism', '')
    if (form.secondarySpecialism === s) return set('secondarySpecialism', '')
    if (!form.primarySpecialism) return set('primarySpecialism', s)
    if (!form.secondarySpecialism) return set('secondarySpecialism', s)
  }

  const chipState = (s: string) => {
    if (form.primarySpecialism === s) return 'primary'
    if (form.secondarySpecialism === s) return 'secondary'
    return 'none'
  }

  const validateStep = () => {
    setError('')
    if (step === 1) {
      if (!form.email || !form.password || !form.confirmPassword)
        return setError('All fields are required.'), false
      if (form.password.length < 8)
        return setError('Password must be at least 8 characters.'), false
      if (form.password !== form.confirmPassword)
        return setError('Passwords do not match.'), false
    }
    if (step === 2) {
      if (!form.fullName || !form.currentRole)
        return setError('Name and current role are required.'), false
    }
    if (step === 3) {
      if (!form.primarySpecialism)
        return setError('Select at least one specialism.'), false
    }
    return true
  }

  const next = () => {
    if (!validateStep()) return
    setStep(s => Math.min(s + 1, TOTAL_STEPS))
  }
  const back = () => setStep(s => Math.max(s - 1, 1))

  const handleSubmit = async () => {
    if (!validateStep()) return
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
        role: 'marketer',
        full_name: form.fullName,
        email: form.email,
        city: form.city,
      })

      await supabase.from('marketer_profiles').upsert({
        id: userId,
        current_role: form.currentRole,
        years_of_experience: form.yoeIndex,
        primary_specialism: form.primarySpecialism,
        secondary_specialism: form.secondarySpecialism,
        linkedin_url: form.linkedinUrl,
        bio: form.bio,
      })

      router.push('/signup/marketer/verify')
    })
  }

  const progress = ((step - 1) / (TOTAL_STEPS - 1)) * 100

  return (
    <div className="min-h-screen bg-[#080810] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-6">
        <Link href="/" className="text-white font-bold text-xl tracking-tight">
          markify<span className="text-indigo-400">.</span>
        </Link>
        <span className="text-white/40 text-sm">Step {step} of {TOTAL_STEPS}</span>
      </div>

      {/* Progress bar */}
      <div className="px-8 mb-1">
        <div className="h-0.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 progress-fill rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Step dots */}
      <div className="flex items-center gap-2 px-8 pt-3 pb-8">
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i + 1 < step ? 'bg-indigo-500 w-6' :
              i + 1 === step ? 'bg-indigo-400 w-8' :
              'bg-white/15 w-4'
            }`}
          />
        ))}
      </div>

      {/* Form card */}
      <div className="flex-1 flex items-start justify-center px-4 pb-16">
        <div className="w-full max-w-md">
          <div key={step} className="step-enter">
            {step === 1 && (
              <StepWrapper
                title="Create your account"
                subtitle="Start building your senior marketer profile."
              >
                <Field label="Email address" type="email" value={form.email} onChange={v => set('email', v)} placeholder="you@example.com" />
                <Field label="Password" type="password" value={form.password} onChange={v => set('password', v)} placeholder="Min. 8 characters" />
                <Field label="Confirm password" type="password" value={form.confirmPassword} onChange={v => set('confirmPassword', v)} placeholder="Repeat password" />
              </StepWrapper>
            )}

            {step === 2 && (
              <StepWrapper
                title="About you"
                subtitle="Tell us about your current position."
              >
                <Field label="Full name" value={form.fullName} onChange={v => set('fullName', v)} placeholder="Your full name" />
                <Field label="Current or most recent role" value={form.currentRole} onChange={v => set('currentRole', v)} placeholder="e.g. Head of Growth, Senior Brand Manager" />
                <Field label="City / location" value={form.city} onChange={v => set('city', v)} placeholder="e.g. London, Dubai, New York" />

                <div className="mt-2">
                  <label className="block text-sm font-medium text-white/70 mb-3">
                    Years of experience
                    <span className="ml-2 text-indigo-300 font-semibold">{YOE_LABELS[form.yoeIndex]}</span>
                  </label>
                  <input
                    type="range"
                    min={1} max={7}
                    value={form.yoeIndex}
                    onChange={e => set('yoeIndex', Number(e.target.value))}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-white/30 mt-1">
                    <span>Starter</span><span>Seasoned</span>
                  </div>
                </div>
              </StepWrapper>
            )}

            {step === 3 && (
              <StepWrapper
                title="Your specialisms"
                subtitle="Select up to 2 — first pick is primary."
              >
                <div className="flex flex-wrap gap-2 mt-1">
                  {SPECIALISMS.map(s => {
                    const state = chipState(s)
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleSpecialism(s)}
                        className={`px-3.5 py-2 rounded-full text-sm border font-medium transition-all duration-150 ${
                          state === 'primary'
                            ? 'bg-indigo-500/20 border-indigo-500/60 text-indigo-300'
                            : state === 'secondary'
                            ? 'bg-purple-500/15 border-purple-500/40 text-purple-300'
                            : 'bg-white/4 border-white/12 text-white/50 hover:border-white/30 hover:text-white/80'
                        }`}
                      >
                        {state === 'primary' && <span className="mr-1 text-indigo-400">①</span>}
                        {state === 'secondary' && <span className="mr-1 text-purple-400">②</span>}
                        {s}
                      </button>
                    )
                  })}
                </div>
                <p className="text-xs text-white/30 mt-4">
                  ① Primary · ② Secondary (optional)
                </p>
              </StepWrapper>
            )}

            {step === 4 && (
              <StepWrapper
                title="Your presence"
                subtitle="Help hiring managers find and verify you."
              >
                <Field
                  label="LinkedIn URL"
                  value={form.linkedinUrl}
                  onChange={v => set('linkedinUrl', v)}
                  placeholder="https://linkedin.com/in/yourname"
                />
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">
                    Short bio <span className="text-white/30 font-normal">(optional)</span>
                  </label>
                  <textarea
                    value={form.bio}
                    onChange={e => set('bio', e.target.value)}
                    rows={4}
                    placeholder="What makes you the marketer brands want? Keep it punchy."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 resize-none input-field transition-all"
                  />
                  <div className="text-right text-xs text-white/25 mt-1">{form.bio.length}/280</div>
                </div>
              </StepWrapper>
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
              <button
                onClick={back}
                className="flex items-center gap-2 text-white/40 hover:text-white text-sm transition-colors"
              >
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
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-2.5 rounded-full transition-all duration-150"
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
                className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold px-6 py-2.5 rounded-full transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending ? 'Creating profile…' : 'Create my profile'}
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
            <Link href="/signin" className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

function StepWrapper({ title, subtitle, children }: {
  title: string; subtitle: string; children: React.ReactNode
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-1">{title}</h2>
      <p className="text-white/45 text-sm mb-8">{subtitle}</p>
      <div className="space-y-5">{children}</div>
    </div>
  )
}

function Field({ label, value, onChange, placeholder, type = 'text' }: {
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
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 input-field transition-all focus:border-indigo-500/50"
      />
    </div>
  )
}
