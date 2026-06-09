"use client";

import { useState } from "react";

/** Today's date as YYYY-MM-DD in the visitor's own timezone (computed in their browser). */
function todayLocal(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

const primaryBtn =
  "w-full rounded-lg bg-indigo-600 px-4 py-3 text-lg font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50";
const secondaryBtn =
  "w-full rounded-lg border border-slate-300 px-4 py-3 font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50";
const inputCls =
  "mt-1 w-full rounded-lg border border-slate-300 px-4 py-3 text-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

export default function CheckInForm({ ticket, demo = false }: { ticket: string; demo?: boolean }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState(todayLocal);
  const [done, setDone] = useState<{ ok: boolean; message: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setFirstName("");
    setLastName("");
    setEmail("");
    setDate(todayLocal());
    setError(null);
    setDone(null);
  }

  async function submit() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jiraTicketId: ticket,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          date,
        }),
      });
      const data = await res.json();
      if (data.status === "submitted") {
        setDone({ ok: true, message: `Thanks, ${data.name} — you're checked in! ✅` });
      } else {
        setError(data.message ?? "Something went wrong. Please try again.");
      }
    } catch {
      setError("Network hiccup — please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="space-y-6 text-center">
        <p className={`text-xl font-semibold ${done.ok ? "text-emerald-600" : "text-amber-600"}`}>
          {done.message}
        </p>
        {done.ok ? (
          <button onClick={reset} className={secondaryBtn}>
            Check in someone else
          </button>
        ) : null}
      </div>
    );
  }

  const canSubmit = Boolean(firstName.trim() && lastName.trim() && email.trim() && date);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
      className="space-y-4"
    >
      {demo ? (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-center text-xs text-amber-700">
          Demo mode — no Workato endpoint connected yet
        </p>
      ) : null}

      <Field label="First name" value={firstName} onChange={setFirstName} autoFocus />
      <Field label="Last name" value={lastName} onChange={setLastName} />
      <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />

      <label className="block">
        <span className="text-sm font-medium text-slate-700">Date</span>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className={inputCls}
          required
        />
      </label>

      <button type="submit" disabled={loading || !canSubmit} className={primaryBtn}>
        {loading ? "Submitting…" : "Confirm attendance"}
      </button>

      {error ? <p className="text-center text-sm text-rose-600">{error}</p> : null}
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  autoFocus = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        type={type}
        value={value}
        autoFocus={autoFocus}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
        required
      />
    </label>
  );
}
