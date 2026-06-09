import { NextResponse } from "next/server";
import { getBackend } from "@/lib/attendance";
import { validateSubmission } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const jiraTicketId = typeof body?.jiraTicketId === "string" ? body.jiraTicketId.trim() : "";

  if (!jiraTicketId) {
    return NextResponse.json(
      { status: "error", message: "Missing event reference — please rescan the QR code." },
      { status: 400 },
    );
  }

  const result = validateSubmission(body);
  if (!result.ok) {
    return NextResponse.json({ status: "error", message: result.error }, { status: 400 });
  }

  try {
    await getBackend(jiraTicketId).submit(result.value);
  } catch (e) {
    console.error("[check-in] submit failed:", e instanceof Error ? e.message : e);
    return NextResponse.json(
      { status: "error", message: "Couldn't save your check-in. Please try again." },
      { status: 502 },
    );
  }

  return NextResponse.json({
    status: "submitted",
    name: `${result.value.firstName} ${result.value.lastName}`,
  });
}
