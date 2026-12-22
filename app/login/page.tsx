
"use client";

import { useState } from "react";
import Link from "next/link";

export default function Login() {
  const [signup, setSignup] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setBusy(true);
    setMsg("");

    const formData = new FormData(e.currentTarget);

    const f: Record<string, string> = {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    };

    if (signup) {
      f.name = String(formData.get("name") ?? "");
    }

    try {
      const r = await fetch(
        signup ? "/api/auth/register" : "/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(f),
        }
      );

      const data = await r.json();

      if (!r.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      location.href = "/dashboard";
    } catch (error) {
      setMsg(
        error instanceof Error
          ? error.message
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
      <h1>{signup ? "Create account" : "Sign in"}</h1>

      {signup && (
        <label className="block">
          Name
          <input
            name="name"
            required
            maxLength={60}
            className="in"
          />
        </label>
      )}

      <label className="block">
        Email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="in"
        />
      </label>

      <label className="block">
        Password
        <input
          name="password"
          type="password"
          minLength={8}
          maxLength={72}
          required
          autoComplete={
            signup ? "new-password" : "current-password"
          }
          className="in"
        />
      </label>

      <button className="btn w-full" disabled={busy}>
        {busy
          ? "Please wait"
          : signup
          ? "Register"
          : "Sign in"}
      </button>

      <p role="status">{msg}</p>

      {!signup && (
        <Link className="underline" href="/forgot-password">
          Forgot password?
        </Link>
      )}

      <button
        type="button"
        className="block underline"
        onClick={() => {
          setSignup(!signup);
          setMsg("");
        }}
      >
        {signup
          ? "I already have an account"
          : "Create a new account"}
      </button>
    </form>
  );
}
