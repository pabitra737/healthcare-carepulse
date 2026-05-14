"use client";

import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type CancellationModalProps = {
  isOpen: boolean;
  appointmentId: string;
  patientName: string;
  onSubmit: (appointmentId: string, reason: string) => Promise<void>;
  onClose: () => void;
};

export default function CancellationModal({
  isOpen,
  appointmentId,
  patientName,
  onSubmit,
  onClose,
}: CancellationModalProps) {
  const [reason, setReason] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!reason.trim()) {
      setError("Cancellation reason is required.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      await onSubmit(appointmentId, reason);
      setReason("");
      onClose();
    } catch (e: any) {
      setError(e?.message ?? "Failed to cancel appointment");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setReason("");
    setError("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="shad-dialog sm:max-w-md">
        <DialogHeader className="mb-4 space-y-3">
          <DialogTitle>Cancel Appointment</DialogTitle>
          <DialogDescription>
            Canceling appointment for {patientName}. Please provide a reason.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {error ? <p className="text-sm text-red-500">{error}</p> : null}

          <textarea
            placeholder="Enter cancellation reason (e.g., Patient rescheduled, Doctor emergency)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="shad-input min-h-32 w-full resize-none"
            disabled={isLoading}
          />

          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
              className="border-dark-500 text-dark-700 hover:bg-dark-400"
            >
              Keep Appointment
            </Button>

            <Button
              onClick={handleSubmit}
              disabled={isLoading || !reason.trim()}
              className="shad-danger-btn"
            >
              {isLoading ? "Cancelling..." : "Cancel Appointment"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
