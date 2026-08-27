"use client"

import Link from "next/link"
import { AlertTriangle, Check } from "lucide-react"

import { ACKNOWLEDGEMENTS, type AcknowledgementId } from "@/lib/terms"

interface Props {
  accepted: Record<string, boolean>
  onChange: (next: Record<string, boolean>) => void
}

export function allAcknowledged(accepted: Record<string, boolean>) {
  return ACKNOWLEDGEMENTS.every((item) => accepted[item.id])
}

export function TermsAcknowledgement({ accepted, onChange }: Props) {
  function toggle(id: AcknowledgementId) {
    onChange({ ...accepted, [id]: !accepted[id] })
  }

  return (
    <div className="border border-amber-600/40 bg-amber-400/10">
      <div className="flex items-start gap-3 px-6 py-5 border-b border-amber-600/30">
        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
        <div>
          <h3 className="font-serif text-lg">Before you book, please read this properly</h3>
          <p className="text-sm text-muted-foreground mt-1">
            These three points are the ones guests most often get wrong. Tick each to continue.
          </p>
        </div>
      </div>

      <div className="divide-y divide-amber-600/20">
        {ACKNOWLEDGEMENTS.map((item) => {
          const checked = Boolean(accepted[item.id])
          return (
            <label
              key={item.id}
              className="flex items-start gap-4 px-6 py-5 cursor-pointer hover:bg-amber-400/10 transition-colors"
            >
              <span
                className={`mt-0.5 w-5 h-5 shrink-0 border flex items-center justify-center transition-colors ${
                  checked ? "bg-navy border-navy text-white" : "border-navy/40 bg-background"
                }`}
              >
                {checked && <Check className="w-3.5 h-3.5" />}
              </span>
              <input
                type="checkbox"
                className="sr-only"
                checked={checked}
                onChange={() => toggle(item.id)}
              />
              <span>
                <span className="block text-sm font-medium">{item.label}</span>
                <span className="block text-sm text-muted-foreground mt-1.5 leading-relaxed">
                  {item.detail}
                </span>
              </span>
            </label>
          )
        })}
      </div>

      <p className="px-6 py-4 text-xs text-muted-foreground border-t border-amber-600/30">
        Ticking these also means you accept our{" "}
        <Link href="/terms" target="_blank" className="underline hover:text-foreground">
          full terms and conditions
        </Link>
        .
      </p>
    </div>
  )
}
