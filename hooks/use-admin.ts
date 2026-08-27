"use client"

import { useEffect, useState } from "react"
import { type User, onAuthStateChanged } from "firebase/auth"
import { doc, getDoc } from "firebase/firestore"

import { auth, db } from "@/lib/firebase"

interface AdminState {
  user: User | null
  isAdmin: boolean
  loading: boolean
}

/**
 * Being signed in is not the same as being staff. Membership is a document at
 * `admins/{uid}` that only the Firebase console can create — the same check
 * firestore.rules makes, so the UI and the database agree on who is an admin.
 */
export function useAdmin(): AdminState {
  const [state, setState] = useState<AdminState>({ user: null, isAdmin: false, loading: true })

  useEffect(() => {
    return onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setState({ user: null, isAdmin: false, loading: false })
        return
      }
      try {
        const snap = await getDoc(doc(db, "admins", user.uid))
        setState({ user, isAdmin: snap.exists(), loading: false })
      } catch {
        // Rules deny the read for non-admins, which is itself the answer.
        setState({ user, isAdmin: false, loading: false })
      }
    })
  }, [])

  return state
}
