"use client";

import { StreamVideo, StreamVideoClient } from "@stream-io/video-react-sdk";
import { useEffect, useState } from "react";

interface StreamClientProviderProps {
  children: React.ReactNode;
  userId: string;
  userName: string;
}

export const StreamClientProvider = ({
  children,
  userId,
  userName,
}: StreamClientProviderProps) => {
  const [client, setClient] = useState<StreamVideoClient | null>(null);

  useEffect(() => {
    if (!userId || !userName) return;

    let streamClient: StreamVideoClient; // ← declare here so cleanup can access it

    const initClient = async () => {
      const res = await fetch("/api/stream/token", {
        method: "POST",
        body: JSON.stringify({ userId, userName }),
        headers: { "Content-Type": "application/json" },
      });
      const { token } = await res.json();

      streamClient = new StreamVideoClient({
        apiKey: process.env.NEXT_PUBLIC_STREAM_API_KEY!,
        user: { id: userId, name: userName },
        tokenProvider: () => Promise.resolve(token),
      });

      setClient(streamClient);
    };

    initClient();

    return () => {
      streamClient?.disconnectUser(); // ← cleanup INSIDE useEffect return
    };
  }, [userId, userName]); // ← closing the useEffect here

  if (!client) return null;

  return <StreamVideo client={client}>{children}</StreamVideo>; // ← JSX return
};
