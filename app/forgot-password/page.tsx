"use client";
import { useState } from "react";
import Link from "next/link";

export default function ForgotPassword() {
  const [message, setMessage] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage(""); setError("");
    const email = new FormData(e.currentTarget).get("email");
    try {
      const r = await fetch("/api/auth/forgot-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Could not process request.");
      setMessage(data.message);
    } catch (e) { setError(e instanceof Error ? e.message : "Please try again."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="card mx-auto max-w-sm space-y-3">
    <h1>Forgot password?</h1>
    <p>Enter the email address for your account. If it exists, we’ll send a password-reset link.</p>
    <label className="block">Email<input name="email" type="email" required autoComplete="email" className="in" /></label>
    <button className="btn w-full" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</button>
    <p role="status">{message || error}</p>
    <Link className="underline" href="/login">Back to sign in</Link>
  </form>;
}
