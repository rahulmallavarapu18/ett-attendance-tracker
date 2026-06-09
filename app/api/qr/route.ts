import { NextResponse } from "next/server";
import QRCode from "qrcode";

export const dynamic = "force-dynamic";

// Renders a QR code (SVG) for whatever URL is passed as ?data=. Used by the
// /admin generator to produce one printable code per event (Jira ticket).
export async function GET(req: Request) {
  const data = new URL(req.url).searchParams.get("data");
  if (!data) {
    return new NextResponse("Missing 'data' query param.", { status: 400 });
  }

  const svg = await QRCode.toString(data, { type: "svg", margin: 1, width: 320 });
  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}
