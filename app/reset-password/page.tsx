
"use client";

import { useState } from "react";
import Link from "next/link";

export default function ResetPassword() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setBusy(true);
    setMessage("");
    setError("");

    const formData = new FormData(e.currentTarget);
    const password = String(formData.get("password") ?? "");

    const token =
      new URLSearchParams(window.location.search).get("token") || "";

    try {
      const r = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          password,
        }),
      });

      const data = await r.json();

      if (!r.ok) {
        throw new Error(
          data.error || "Could not reset password."
        );
      }

      setMessage(
        "Your password has been changed. You can now sign in."
      );
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="card mx-auto max-w-sm space-y-3"
    >
      <h1>Choose a new password</h1>

      <label className="block">
        New password
        <input
          name="password"
          type="password"
          minLength={8}
          maxLength={72}
          required
          autoComplete="new-password"
          className="in"
        />
      </label>

      <button className="btn w-full" disabled={busy}>
        {busy ? "Saving…" : "Reset password"}
      </button>

      <p role="status">{message || error}</p>

      {message && (
        <Link className="underline" href="/login">
          Go to sign in
        </Link>
      )}
    </form>
  );
}
