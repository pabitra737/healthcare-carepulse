import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const data = await req.json();

  // Normally call PDFShift / Puppeteer here

  const fakePdfUrl = `https://yourapp.com/prescriptions/${data.id}.pdf`;

  return NextResponse.json({
    url: fakePdfUrl,
  });
}
