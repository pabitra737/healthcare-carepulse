"use client";

import {
  CallControls,
  CallingState,
  SpeakerLayout,
  StreamCall,
  StreamTheme,
  useCallStateHooks,
  useStreamVideoClient,
} from "@stream-io/video-react-sdk";
import "@stream-io/video-react-sdk/dist/css/styles.css";
import { useEffect, useRef, useState } from "react";

interface VideoCallProps {
  callId: string;
  onDisconnect: () => void;
}

const CallUI = ({ onDisconnect }: { onDisconnect: () => void }) => {
  const { useCallCallingState } = useCallStateHooks();
  const callingState = useCallCallingState();

  useEffect(() => {
    if (callingState === CallingState.LEFT) {
      onDisconnect();
    }
  }, [callingState, onDisconnect]); // ✅ use useEffect instead of calling during render

  if (callingState === CallingState.LEFT) return null;

  return (
    <StreamTheme>
      <SpeakerLayout participantsBarPosition="bottom" />
      <CallControls />
    </StreamTheme>
  );
};

const VideoCall = ({ callId, onDisconnect }: VideoCallProps) => {
  const client = useStreamVideoClient();
  const [call, setCall] = useState<any>(null);
  const callRef = useRef<any>(null); // ✅ ref to avoid stale closure

  useEffect(() => {
    if (!client) return;

    const initCall = async () => {
      const newCall = client.call("default", callId);
      await newCall.join({ create: true });
      callRef.current = newCall; // ✅ store in ref
      setCall(newCall);
    };

    initCall();

    return () => {
      callRef.current?.leave(); // ✅ always has latest value
    };
  }, [client, callId]);

  if (!call)
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-dark-700">Connecting to call...</p>
      </div>
    );

  return (
    <StreamCall call={call}>
      <CallUI onDisconnect={onDisconnect} />
    </StreamCall>
  );
};

export default VideoCall;
