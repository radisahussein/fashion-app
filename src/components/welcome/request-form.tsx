"use client"

import { useState, useTransition } from "react"
import Script from "next/script"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FieldError, Label } from "@/components/ui/label"
import { requestAccountAction, type RequestResult } from "@/app/actions/account-requests"

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

/** Asks for an account: the owner adds each person by hand, so this only leaves a name and an email. */
export function RequestForm() {
  const [result, setResult] = useState<RequestResult | null>(null)
  const [pending, startTransition] = useTransition()

  if (result?.ok) {
    return (
      <div role="status" className="rounded-lg border border-line bg-surface p-5">
        <p className="type-title">Thank you.</p>
        <p className="mt-2 text-body text-ink-2">Your request is in. You will hear back by email once your account is ready.</p>
      </div>
    )
  }

  const fields = result && !result.ok ? result.fields : undefined
  const formError = result && !result.ok && !fields ? result.error : null

  // onSubmit, not the form action: React clears an action's fields, and a refused request should keep what was typed.
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      // A server that cannot be reached rejects; /welcome has no error boundary, so show it here and keep what was typed.
      const outcome = await requestAccountAction(formData).catch(() => null)
      setResult(outcome ?? { ok: false, error: "Could not reach the server. Check your connection, then try again." })
    })
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="request-name">Name</Label>
        <Input
          id="request-name"
          name="name"
          autoComplete="name"
          placeholder="Your name"
          required
          aria-invalid={fields?.name ? true : undefined}
          aria-describedby={fields?.name ? "request-name-error" : undefined}
        />
        {fields?.name && <FieldError id="request-name-error">{fields.name[0]}</FieldError>}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="request-email">Email</Label>
        <Input
          id="request-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          aria-invalid={fields?.email ? true : undefined}
          aria-describedby={fields?.email ? "request-email-error" : undefined}
        />
        {fields?.email && <FieldError id="request-email-error">{fields.email[0]}</FieldError>}
      </div>
      {/* The trap field: people never see it, scripts fill every field they find. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {SITE_KEY && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
          <div className="cf-turnstile" data-sitekey={SITE_KEY} />
        </>
      )}
      {formError && (
        <div role="alert">
          <FieldError>{formError}</FieldError>
        </div>
      )}
      <Button type="submit" disabled={pending} aria-busy={pending} className="w-full">
        {pending ? "Sending…" : "Request an account"}
      </Button>
      <p className="text-label text-ink-2">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-accent underline underline-offset-2">
          Sign in
        </Link>
        .
      </p>
    </form>
  )
}
