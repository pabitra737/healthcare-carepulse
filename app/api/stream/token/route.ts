import { NextRequest, NextResponse } from "next/server";
import { StreamClient } from "@stream-io/node-sdk";

export async function POST(req: NextRequest) {
  try {
    const { userId, userName } = await req.json();

    const client = new StreamClient(
      process.env.NEXT_PUBLIC_STREAM_API_KEY!,
      process.env.STREAM_SECRET_KEY!
    );

    const token = client.generateUserToken({ user_id: userId });

    return NextResponse.json({ token });
  } catch (error) {
    console.error("Stream token error:", error);
    return NextResponse.json({ error: "Failed to generate token" }, { status: 500 });
  }
}
