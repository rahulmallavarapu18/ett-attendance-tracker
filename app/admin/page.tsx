"use client";

import { useState } from "react";

// Stateless QR generator. Enter one Jira ticket per line; each gets its own
// self-contained check-in QR (URL carries the ticket as ?t=). Print one per
// event — they all point at the same app, so any number can run concurrently.
export default function AdminPage() {
  const [raw, setRaw] = useState("");
  const origin = typeof window !== "undefined" ? window.location.origin : "";

  const tickets = Array.from(
    new Set(
      raw
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  );

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-2xl font-bold">QR generator</h1>
      <p className="mt-1 text-sm text-slate-500">
        One Jira ticket per line. Each gets its own check-in QR — print one per event.
      </p>

      <textarea
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        rows={5}
        placeholder={"ETT-440\nETT-572"}
        className="mt-4 w-full rounded-lg border border-slate-300 p-3 font-mono text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
      />

      {tickets.length === 0 ? (
        <p className="mt-8 text-center text-sm text-slate-400">Codes appear here as you type.</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {tickets.map((t) => {
            const url = `${origin}/?t=${encodeURIComponent(t)}`;
            const qr = `/api/qr?data=${encodeURIComponent(url)}`;
            return (
              <div key={t} className="rounded-xl border border-slate-200 p-4 text-center">
                <p className="font-mono font-semibold">{t}</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qr} alt={`Check-in QR for ${t}`} className="mx-auto my-3 h-44 w-44" />
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="block break-all text-xs text-indigo-600 underline"
                >
                  {url}
                </a>
                <a
                  href={qr}
                  download={`checkin-${t}.svg`}
                  className="mt-2 inline-block text-sm text-slate-600 underline"
                >
                  Download QR
                </a>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
