
"use client";

import { useState } from "react";
import {
  api,
  useEntries,
  Entry,
  MOODS,
  SupportBanner,
  List,
} from "@/components/ui";

export default function Journal() {
  const { data, error, load } = useEntries();

  const [edit, setEdit] = useState<Entry>();
  const [key, setKey] = useState(0);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [help, setHelp] = useState(false);

  async function run(task: () => Promise<void>) {
    setBusy(true);
    setMsg("");

    try {
      await task();
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const reset = () => {
    setEdit(undefined);
    setKey((k) => k + 1);
  };

  function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);

    const f = {
      title: String(formData.get("title") ?? ""),
      body: String(formData.get("body") ?? ""),
      mood: String(formData.get("mood") ?? "3"),
      stress: String(formData.get("stress") ?? "5"),
      entry_date: String(formData.get("entry_date") ?? ""),
    };

    run(async () => {
      const r = await api("/api/journal", {
        method: "POST",
        body: JSON.stringify({
          ...f,
          id: edit?.id,
          mood: Number(f.mood),
          stress: Number(f.stress),
        }),
      });

      setHelp(r.distress);
      setMsg("Saved.");
      reset();
      await load();
    });
  }

  return (
    <>
      <h1>Private journal</h1>

      {help && <SupportBanner />}

      <form
        key={key}
        onSubmit={save}
        className="card space-y-3"
      >
        <label className="block">
          Title
          <input
            name="title"
            required
            maxLength={120}
            defaultValue={edit?.title}
            className="in"
          />
        </label>

        <label className="block">
          Entry
          <textarea
            name="body"
            required
            maxLength={5000}
            rows={6}
            defaultValue={edit?.body}
            className="in"
          />
        </label>

        <label className="block">
          Mood
          <select
            name="mood"
            defaultValue={edit?.mood ?? 3}
            className="in"
          >
            {MOODS.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          Stress (1 to 10)
          <input
            name="stress"
            type="number"
            min={1}
            max={10}
            required
            defaultValue={edit?.stress ?? 5}
            className="in"
          />
        </label>

        <label className="block">
          Date
          <input
            name="entry_date"
            type="date"
            required
            defaultValue={
              edit?.entry_date ??
              new Date().toLocaleDateString("en-CA")
            }
            className="in"
          />
        </label>

        <button className="btn" disabled={busy}>
          Save entry
        </button>

        {edit && (
          <button
            type="button"
            onClick={reset}
            className="underline"
          >
            Cancel edit
          </button>
        )}
      </form>

      <p role="status">
        {busy ? "Working" : msg || error}
      </p>

      <p className="text-sm">
        Pressing Analyze sends that entry and your recent ratings to Google Gemini.
      </p>

      {!data ? (
        <p>Loading</p>
      ) : !data.entries.length ? (
        <p>No entries yet. Write your first one above.</p>
      ) : (
        data.entries.map((x) => (
          <article key={x.id} className="card space-y-2">
            <h2>{x.title}</h2>

            <p className="text-sm">
              {x.entry_date}, {MOODS[x.mood - 1]}, stress {x.stress}/10
            </p>

            <p className="whitespace-pre-wrap">{x.body}</p>

            {(x.distress || x.ai?.needsSupport) && (
              <SupportBanner />
            )}

            {x.ai && (
              <div className="rounded-lg bg-mist p-3">
                <p>{x.ai.summary}</p>

                <List
                  items={[
                    ...x.ai.patterns,
                    ...x.ai.suggestions,
                    x.ai.breathing,
                  ]}
                />
              </div>
            )}

            <div className="flex gap-4">
              <button
                className="btn"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    const r = await api("/api/ai", {
                      method: "POST",
                      body: JSON.stringify({
                        type: "analyze",
                        id: x.id,
                      }),
                    });

                    if (r.support) setHelp(true);

                    await load();
                    scrollTo(0, 0);
                  })
                }
              >
                Analyze
              </button>

              <button
                className="underline"
                onClick={() => {
                  setEdit(x);
                  setKey((k) => k + 1);
                  scrollTo(0, 0);
                }}
              >
                Edit
              </button>

              <button
                className="underline"
                disabled={busy}
                onClick={(e) => {
                  const b = e.currentTarget;

                  if (b.dataset.sure) {
                    run(async () => {
                      await api("/api/journal?id=" + x.id, {
                        method: "DELETE",
                      });

                      reset();
                      await load();
                    });
                  } else {
                    b.dataset.sure = "1";
                    b.textContent = "Press again to delete";
                  }
                }}
              >
                Delete
              </button>
            </div>
          </article>
        ))
      )}
    </>
  );
}
