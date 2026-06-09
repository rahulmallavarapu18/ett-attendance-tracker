// A check-in is a submitted record. This layer sends it to a single Workato
// endpoint (GET with query params) that logs it against the Jira ticket from
// the QR. With no Workato env configured it falls back to a no-op mock so the
// app runs locally.

export type AttendanceRecord = {
  firstName: string;
  lastName: string;
  email: string;
  /** Local calendar date the attendee picked, as YYYY-MM-DD. */
  date: string;
};

export interface AttendanceBackend {
  submit(record: AttendanceRecord): Promise<void>;
}

export function isMock(): boolean {
  return !process.env.WORKATO_API_URL;
}

export function getBackend(jiraTicketId: string): AttendanceBackend {
  const baseUrl = process.env.WORKATO_API_URL;
  if (baseUrl) return new WorkatoBackend(baseUrl, process.env.WORKATO_API_KEY?.trim(), jiraTicketId);
  return new MockBackend();
}

class WorkatoBackend implements AttendanceBackend {
  constructor(
    private readonly baseUrl: string,
    private readonly apiKey: string | undefined,
    private readonly jiraTicketId: string,
  ) {}

  async submit(record: AttendanceRecord): Promise<void> {
    // The Workato endpoint is a GET that reads query params (matches the recipe trigger).
    const url = new URL(this.baseUrl);
    url.searchParams.set("jiraTicketId", this.jiraTicketId);
    url.searchParams.set("firstName", record.firstName);
    url.searchParams.set("lastName", record.lastName);
    url.searchParams.set("email", record.email);
    url.searchParams.set("date", record.date);

    const headers: Record<string, string> = { accept: "application/json" };
    // Workato API Management authenticates API-key clients via the API-TOKEN header.
    if (this.apiKey) headers["API-TOKEN"] = this.apiKey;

    const res = await fetch(url, {
      method: "GET",
      headers,
      // A check-in line should fail fast rather than hang.
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`Workato submit ${res.status} ${detail}`.trim());
    }
  }
}

// --- Mock backend (local dev / demo) ----------------------------------------

class MockBackend implements AttendanceBackend {
  async submit(): Promise<void> {
    // Mock mode: no external call — the form just shows success locally.
  }
}
