"use client";
import { useState } from "react";
export default function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    const r = await fetch("/api/auth/sign-in/email", { method: "POST", headers: { "Content-Type": "application/json" }, body });
    if (r.ok) location.href = "/admin";
    else { setError(r.status === 429 ? "Too many attempts. Wait a minute." : "Wrong email or password."); setBusy(false); }
  }
  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="mb-6 text-2xl font-semibold">Staff login</h1>
      <form onSubmit={submit} className="grid gap-3">
        <input name="email" type="email" required placeholder="Email" className="border border-slate-400 p-2" />
        <input name="password" type="password" required placeholder="Password" className="border border-slate-400 p-2" />
        <button disabled={busy} className="bg-indigo-900 p-2 text-white">Log in</button>
        <p role="alert" className="text-red-700">{error}</p>
      </form>
    </main>
  );
}
