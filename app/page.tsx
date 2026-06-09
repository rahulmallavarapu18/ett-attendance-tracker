import { isMock } from "@/lib/attendance";
import CheckInForm from "./check-in-form";

// The event (Jira ticket) comes from the QR's ?t= param, so don't cache.
export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ t?: string }>;
}) {
  const { t } = await searchParams;
  const ticket = (t ?? "").trim();

  if (!ticket) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12 text-center">
        <h1 className="text-2xl font-bold">No event selected</h1>
        <p className="mt-2 text-slate-500">Please scan your event&apos;s QR code to check in.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <header className="mb-8 text-center">
        <p className="text-sm font-medium uppercase tracking-wide text-indigo-600">Check-in</p>
      </header>

      <CheckInForm ticket={ticket} demo={isMock()} />
    </main>
  );
}
