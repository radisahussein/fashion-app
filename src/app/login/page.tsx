import { LoginForm } from "@/components/auth/login-form"

export default function LoginPage() {
  return (
    <main className="mx-auto min-h-dvh max-w-[22rem] px-5 pt-[24dvh] pb-12">
      <h1 className="type-display">Wardrobe</h1>
      <p className="mt-1 text-body text-ink-2">Sign in to your closet.</p>
      <LoginForm />
    </main>
  )
}
