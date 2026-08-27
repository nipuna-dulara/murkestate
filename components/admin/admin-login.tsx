"use client"

import { useState } from "react"
import { signInWithEmailAndPassword, signOut } from "firebase/auth"
import { Loader2, Lock } from "lucide-react"

import { auth } from "@/lib/firebase"

const AUTH_MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "That email and password don't match.",
  "auth/invalid-email": "That doesn't look like an email address.",
  "auth/user-disabled": "This account has been disabled.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
  "auth/network-request-failed": "No connection to Firebase. Check your network.",
}

export function AdminLogin({ notAdminEmail }: { notAdminEmail?: string }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password)
    } catch (err) {
      const code = (err as { code?: string }).code ?? ""
      setError(AUTH_MESSAGES[code] || "Could not sign in. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  if (notAdminEmail) {
    return (
      <div className="max-w-md mx-auto text-center">
        <Lock className="w-6 h-6 mx-auto mb-6 text-muted-foreground" />
        <h1 className="font-serif text-2xl mb-4">Not an estate account</h1>
        <p className="text-muted-foreground mb-8">
          {notAdminEmail} is signed in but is not on the staff list. Ask an existing admin to add
          your account, then sign in again.
        </p>
        <button
          type="button"
          onClick={() => signOut(auth)}
          className="px-8 py-3 text-sm tracking-widest uppercase border border-border hover:bg-secondary transition-colors"
        >
          Sign out
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-10">
        <Lock className="w-6 h-6 mx-auto mb-6 text-muted-foreground" />
        <h1 className="font-serif text-3xl mb-3">Estate sign in</h1>
        <p className="text-muted-foreground text-sm">Bookings, receipts and the calendar.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-card border border-border p-8 space-y-6">
        <div>
          <label htmlFor="admin-email" className="block text-sm tracking-wider uppercase text-muted-foreground mb-2">
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-input border border-border px-4 py-3 focus:outline-none focus:border-primary transition-colors"
          />
        </div>

        <div>
          <label htmlFor="admin-password" className="block text-sm tracking-wider uppercase text-muted-foreground mb-2">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full bg-input border border-border px-4 py-3 focus:outline-none focus:border-primary transition-colors"
          />
        </div>

        {error && (
          <p className="px-4 py-3 text-sm border border-red-600/40 bg-red-500/10 text-red-900 whitespace-pre-line">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full inline-flex items-center justify-center gap-2 py-4 bg-navy text-white text-sm tracking-widest uppercase hover:opacity-85 disabled:opacity-50 transition-opacity"
        >
          {busy ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </button>
      </form>
    </div>
  )
}
