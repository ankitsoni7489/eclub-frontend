import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { QrCode, CheckCircle2, AlertCircle, ShieldCheck, Sparkles } from "lucide-react";
import { attendanceApi } from "../services/api";

export default function QrScanner({ mode = "EVENT", selectedEventId = null, onSuccess }) {
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isScanning, setIsScanning] = useState(true);
  const isProcessingRef = useRef(false);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "eclub-qr-reader",
      {
        fps: 10,
        qrbox: { width: 240, height: 240 },
        aspectRatio: 1.0,
        showTorchButtonIfSupported: true,
      },
      false
    );

    scanner.render(
      async (decodedText) => {
        if (isProcessingRef.current) return;
        isProcessingRef.current = true;
        setIsScanning(false);

        try {
          const parsed = JSON.parse(decodedText);

          if (mode === "EVENT" && parsed.type === "EVENT_QR") {
            const res = await attendanceApi.scanEventQr({
              eventId: parsed.eventId,
              token: parsed.token,
            });
            setStatus({
              type: "success",
              message: res.data.message || "Attendance verified! Your check-in has been recorded.",
            });
            onSuccess?.(res.data);
          } else if (mode === "MEMBER" && parsed.type === "MEMBER_QR") {
            if (!selectedEventId) {
              setStatus({
                type: "error",
                message: "Please select an active event before scanning member IDs.",
              });
              return;
            }
            const res = await attendanceApi.scanMemberQr({
              eventId: selectedEventId,
              userId: parsed.userId,
              token: parsed.token,
            });
            setStatus({
              type: "success",
              message: res.data.message || "Member check-in verified.",
            });
            onSuccess?.(res.data);
          } else {
            setStatus({
              type: "error",
              message: "Invalid QR code format. Please scan an official E-Club QR pass.",
            });
          }
        } catch (err) {
          setStatus({
            type: "error",
            message: err.response?.data?.message || "Unreadable or expired QR code. Try again.",
          });
        } finally {
          setTimeout(() => {
            isProcessingRef.current = false;
            setIsScanning(true);
          }, 2500);
        }
      },
      () => {}
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, [mode, selectedEventId]);

  return (
    <div className="max-w-xl mx-auto my-2">
      <div
        style={{
          background: "#ffffff",
          borderRadius: 20,
          border: "1px solid rgba(15, 23, 42, 0.08)",
          boxShadow: "0 18px 40px -15px rgba(15, 23, 42, 0.08)",
          overflow: "hidden",
        }}
      >
        {/* Top Dark Console Header */}
        <div
          style={{
            background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
            color: "#ffffff",
            padding: "1.25rem 1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
          }}
        >
          <div className="flex items-center gap-3">
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                background: "rgba(239, 68, 68, 0.16)",
                border: "1px solid rgba(239, 68, 68, 0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ef4444",
              }}
            >
              <QrCode size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base m-0">
                  {mode === "EVENT" ? "Event QR Check-In" : "Member Pass Scanner"}
                </h3>
              </div>
              <p className="text-xs text-slate-400 m-0 mt-0.5">
                {mode === "EVENT"
                  ? "Point your camera at the venue screen or event QR poster"
                  : "Scan a member's Virtual ID QR code to log attendance"}
              </p>
            </div>
          </div>

          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "0.3rem 0.7rem",
              borderRadius: 999,
              fontSize: "0.7rem",
              fontWeight: 700,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              background: isScanning ? "rgba(16, 185, 129, 0.16)" : "rgba(245, 158, 11, 0.18)",
              color: isScanning ? "#34d399" : "#fbbf24",
              border: `1px solid ${isScanning ? "rgba(52, 211, 153, 0.3)" : "rgba(251, 191, 36, 0.3)"}`,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: isScanning ? "#34d399" : "#fbbf24",
              }}
            />
            {isScanning ? "Ready" : "Verifying"}
          </span>
        </div>

        {/* Scanner Viewport */}
        <div style={{ padding: "1.5rem" }}>
          <div
            style={{
              borderRadius: 14,
              overflow: "hidden",
              border: "2px dashed rgba(239, 68, 68, 0.35)",
              background: "#f8fafc",
              padding: "0.5rem",
            }}
          >
            <div id="eclub-qr-reader" className="overflow-hidden rounded-lg" />
          </div>

          {/* Live Status Feedback Banner */}
          {status.message && (
            <div
              className="mt-4 flex items-start justify-between gap-3"
              style={{
                padding: "0.9rem 1rem",
                borderRadius: 12,
                background: status.type === "success" ? "#ecfdf5" : "#fef2f2",
                border: `1px solid ${status.type === "success" ? "#a7f3d0" : "#fecaca"}`,
                color: status.type === "success" ? "#065f46" : "#991b1b",
              }}
            >
              <div className="flex items-start gap-2.5">
                {status.type === "success" ? (
                  <CheckCircle2 size={18} style={{ color: "#059669", flexShrink: 0, marginTop: 1 }} />
                ) : (
                  <AlertCircle size={18} style={{ color: "#dc2626", flexShrink: 0, marginTop: 1 }} />
                )}
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider">
                    {status.type === "success" ? "Check-In Confirmed" : "Scan Notice"}
                  </div>
                  <div className="text-sm font-medium mt-0.5">{status.message}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStatus({ type: "", message: "" })}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  color: "inherit",
                  opacity: 0.75,
                }}
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Helpful Footer Tips */}
          <div
            className="mt-4 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500"
            style={{ borderTop: "1px solid rgba(15, 23, 42, 0.06)" }}
          >
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={14} color="#ef4444" /> Instant encrypted token verification
            </span>
            <span className="flex items-center gap-1.5">
              <Sparkles size={14} color="#64748b" /> Keep QR centered inside the frame
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}