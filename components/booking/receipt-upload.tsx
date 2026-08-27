"use client"

import { useRef, useState } from "react"
import { Check, FileUp, Loader2 } from "lucide-react"

import { RECEIPT } from "@/lib/booking-config"
import { describeFirebaseError, uploadReceipt, validateReceipt } from "@/lib/bookings"

interface Props {
  bookingId: string
  /** True once a slip is already on file, so the copy talks about replacing it. */
  hasExisting: boolean
}

export function ReceiptUpload({ bookingId, hasExisting }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState("")

  function pick(next: File | null) {
    setError("")
    setDone(false)
    if (!next) {
      setFile(null)
      return
    }
    const problem = validateReceipt(next)
    if (problem) {
      setFile(null)
      setError(problem)
      return
    }
    setFile(next)
  }

  async function handleUpload() {
    if (!file) return
    setUploading(true)
    setError("")
    try {
      await uploadReceipt(bookingId, file)
      setDone(true)
      setFile(null)
      if (inputRef.current) inputRef.current.value = ""
    } catch (err) {
      // A validation refusal is our own message and already plain English.
      setError(
        err instanceof Error && !(err as { code?: string }).code
          ? err.message
          : describeFirebaseError(err, "We could not upload that receipt. Please try again."),
      )
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <h3 className="font-serif text-xl mb-2">
        {hasExisting ? "Send a different receipt" : "Upload your transfer receipt"}
      </h3>
      <p className="text-sm text-muted-foreground mb-6">
        A clear photo or PDF of the bank slip — we check it against our account by hand. Up to{" "}
        {RECEIPT.maxBytes / 1024 / 1024} MB.
      </p>

      <label
        className={`flex items-center gap-4 border border-dashed px-5 py-6 cursor-pointer transition-colors ${
          file ? "border-navy bg-secondary" : "border-border hover:bg-secondary/60"
        }`}
      >
        <FileUp className="w-5 h-5 shrink-0 text-muted-foreground" />
        <span className="text-sm min-w-0">
          {file ? (
            <>
              <span className="block font-medium truncate">{file.name}</span>
              <span className="block text-muted-foreground">
                {(file.size / 1024 / 1024).toFixed(2)} MB — ready to send
              </span>
            </>
          ) : (
            <>
              <span className="block font-medium">Choose a file</span>
              <span className="block text-muted-foreground">JPG, PNG, HEIC or PDF</span>
            </>
          )}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept={RECEIPT.accept}
          className="sr-only"
          onChange={(e) => pick(e.target.files?.[0] ?? null)}
        />
      </label>

      {error && (
        <p className="mt-4 px-5 py-4 text-sm border border-red-600/40 bg-red-500/10 text-red-900 whitespace-pre-line">
          {error}
        </p>
      )}

      {done && (
        <p className="mt-4 px-5 py-4 text-sm border border-emerald-600/40 bg-emerald-500/10 text-emerald-900 flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          Received. We will check it and confirm your booking here.
        </p>
      )}

      <button
        type="button"
        onClick={handleUpload}
        disabled={!file || uploading}
        className="mt-6 inline-flex items-center gap-2 px-8 py-3 text-sm tracking-widest uppercase bg-navy text-white hover:opacity-85 disabled:opacity-30 transition-opacity"
      >
        {uploading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Sending…
          </>
        ) : (
          "Send receipt"
        )}
      </button>
    </div>
  )
}
