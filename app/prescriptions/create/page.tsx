"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function CreatePrescription() {
  const params = useSearchParams();
  const router = useRouter();

  const appointmentId = params.get("appointmentId");
  const doctorId = params.get("doctorId");
  const mode = (params.get("mode") ?? "create") as "create" | "view" | "edit";

  const isReadOnly = mode === "view";

  const [diagnosis, setDiagnosis] = useState("");
  const [medicines, setMedicines] = useState([{ name: "", dosage: "" }]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadExistingPrescription = async () => {
      if (!appointmentId) return;

      try {
        const res = await fetch(`/api/doctors/appointments/${appointmentId}`);
        const data = await res.json();

        if (!res.ok) return;

        const appointment = data.appointment;

        // Try primary storage (prescriptionPayload field)
        let payload = appointment?.prescriptionPayload;

        // Fallback to note field if prescriptionPayload doesn't exist
        if (!payload && appointment?.note?.startsWith("[PRESCRIPTION]")) {
          payload = appointment.note.replace("[PRESCRIPTION]", "").trim();
        }

        if (!payload) return;

        try {
          const parsed = JSON.parse(payload);
          setDiagnosis(parsed?.diagnosis ?? "");
          if (Array.isArray(parsed?.medicines) && parsed.medicines.length > 0) {
            setMedicines(parsed.medicines);
          }
        } catch (parseError) {
          console.warn("Could not parse prescription payload:", parseError);
        }
      } catch (error) {
        console.error("Failed to load prescription:", error);
      }
    };

    loadExistingPrescription();
  }, [appointmentId]);

  const handleSubmit = async () => {
    if (!appointmentId) {
      setMessage("Missing appointment id");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/prescriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appointmentId,
          diagnosis,
          medicines: medicines.filter((m) => m.name.trim() && m.dosage.trim()),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Failed to save prescription");
        return;
      }

      setMessage("Prescription saved successfully.");
      router.push(`/doctors/${doctorId}/dashboard`);
    } catch (error) {
      setMessage("Failed to save prescription");
    } finally {
      setLoading(false);
    }
  };

  const updateMedicine = (
    index: number,
    key: "name" | "dosage",
    value: string
  ) => {
    setMedicines((prev) =>
      prev.map((medicine, idx) =>
        idx === index ? { ...medicine, [key]: value } : medicine
      )
    );
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <h2 className="text-2xl font-semibold text-white">
        {mode === "edit"
          ? "Edit Prescription"
          : mode === "view"
            ? "View Prescription"
            : "Create Prescription"}
      </h2>

      {message ? <p className="text-sm text-red-400">{message}</p> : null}

      <textarea
        placeholder="Diagnosis"
        value={diagnosis}
        onChange={(e) => setDiagnosis(e.target.value)}
        disabled={isReadOnly}
        className="shad-input min-h-28 w-full"
      />

      {medicines.map((m, i) => (
        <div key={i} className="grid gap-3 sm:grid-cols-2">
          <input
            placeholder="Medicine Name"
            value={m.name}
            disabled={isReadOnly}
            onChange={(e) => updateMedicine(i, "name", e.target.value)}
            className="shad-input"
          />
          <input
            placeholder="Dosage"
            value={m.dosage}
            disabled={isReadOnly}
            onChange={(e) => updateMedicine(i, "dosage", e.target.value)}
            className="shad-input"
          />
        </div>
      ))}

      {!isReadOnly ? (
        <button
          onClick={() => setMedicines([...medicines, { name: "", dosage: "" }])}
          className="rounded-md border border-dark-500 px-4 py-2 text-sm text-dark-700 hover:bg-dark-400"
        >
          Add Medicine
        </button>
      ) : null}

      <div className="flex gap-3">
        {!isReadOnly ? (
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="shad-primary-btn"
          >
            {loading ? "Saving..." : mode === "edit" ? "Update" : "Submit"}
          </button>
        ) : null}

        <button
          onClick={() => router.push(`/doctors/${doctorId}/dashboard`)}
          className="rounded-md border border-dark-500 px-4 py-2 text-sm text-dark-700 hover:bg-dark-400"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
