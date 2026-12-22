
"use client";

import { useState } from "react";
import { api, SupportBanner, List } from "@/components/ui";

type Plan = {
  overview: string;
  sessions: {
    time: string;
    task: string;
  }[];
  relaxation: string[];
};

export default function Planner() {
  const [plan, setPlan] = useState<Plan>();
  const [msg, setMsg] = useState("");
  const [help, setHelp] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);

    const f = {
      goals: String(formData.get("goals") ?? ""),
      hours: String(formData.get("hours") ?? "4"),
      examDate: String(formData.get("examDate") ?? ""),
    };

    setBusy(true);
    setMsg("");
    setPlan(undefined);
    setHelp(false);

    try {
      const r = await api("/api/ai", {
        method: "POST",
        body: JSON.stringify({
          ...f,
          type: "plan",
          hours: Number(f.hours),
        }),
      });

      setPlan(r.result);
      setHelp(!!r.support);
    } catch (x) {
      setMsg((x as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Study and break planner</h1>

      <form onSubmit={submit} className="card space-y-3">
        <label className="block">
          Study goals
          <textarea
            name="goals"
            required
            minLength={3}
            maxLength={1000}
            className="in"
          />
        </label>

        <label className="block">
          Hours available today
          <input
            name="hours"
            type="number"
            min={0.5}
            max={10}
            step={0.5}
            defaultValue={4}
            className="in"
          />
        </label>

        <label className="block">
          Exam date
          <input
            name="examDate"
            type="date"
            required
            min={new Date().toLocaleDateString("en-CA")}
            className="in"
          />
        </label>

        <button className="btn" disabled={busy}>
          {busy ? "Making your plan" : "Make plan"}
        </button>
      </form>

      <p role="status">{msg}</p>

      {help && <SupportBanner />}

      {plan && (
        <div className="card space-y-2">
          <p>{plan.overview}</p>

          <List
            items={plan.sessions.map(
              (s) => `${s.time}: ${s.task}`
            )}
          />

          <h2>Relax</h2>

          <List items={plan.relaxation} />
        </div>
      )}
    </>
  );
}
