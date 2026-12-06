import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, CheckCircle2, Clock, DollarSign, ShieldAlert } from "lucide-react";
import { previewRefund, cancelBooking, getCancellationPolicies } from "@/api";

function computeClientRefundEstimate(booking: any, policies: any[] = []) {
  const originalAmount = Math.max(0, Number(booking?.totalPrice || 0));
  const rawTimestamp = booking?.createdAt || (booking?.date ? `${booking.date}T00:00:00` : null);
  const parsedTime = rawTimestamp ? new Date(rawTimestamp).getTime() : NaN;
  const rawMinutes = !isNaN(parsedTime) ? Math.floor((Date.now() - parsedTime) / 60000) : NaN;
  const minutesElapsed = !isNaN(rawMinutes) && rawMinutes >= 0 ? rawMinutes : 120;

  const activePolicies = (policies || [])
    .filter(
      (p) =>
        p.active !== false &&
        (p.maxHours || 0) >= 24 &&
        (p.type?.toUpperCase() === "ALL" || p.type?.toUpperCase() === booking?.type?.toUpperCase())
    )
    .sort((a, b) => (a.maxHours || 0) - (b.maxHours || 0));

  const matched = activePolicies.find((p) => minutesElapsed <= (p.maxHours || 0) * 60);

  let refundPercentage = 50;
  let fixedFee = 0;
  let policyApplied = "50% refund when cancellation happens within 24 hours of reservation";

  if (minutesElapsed <= 24 * 60) {
    refundPercentage = 50;
    fixedFee = 0;
    policyApplied =
      matched?.maxHours === 24 && matched?.description
        ? matched.description
        : "50% refund when cancellation happens within 24 hours of reservation";
  } else if (matched) {
    refundPercentage = matched.refundPercentage;
    fixedFee = matched.cancellationFee || 0;
    policyApplied = matched.description;
  } else {
    refundPercentage = 20;
    policyApplied = "20% refund after 24 hours of reservation";
  }

  const refundAmount = Math.round(Math.max(0, (originalAmount * refundPercentage) / 100 - fixedFee) * 100) / 100;
  const cancellationFee = Math.round(Math.max(0, originalAmount - refundAmount) * 100) / 100;
  const deductionPercentage =
    originalAmount > 0 ? Math.round((cancellationFee / originalAmount) * 10000) / 100 : 0;

  return {
    originalAmount,
    refundAmount,
    cancellationFee,
    refundPercentage,
    deductionPercentage,
    policyApplied,
    hoursElapsed: Math.floor(minutesElapsed / 60),
    minutesElapsed,
    status: "PENDING",
    expectedTimeline: "5-7 business days",
  };
}

const PREDEFINED_REASONS = [
  "Change of travel plans",
  "Medical emergency",
  "Found better flight/hotel price",
  "Flight schedule change / Delay",
  "Personal / Family emergency",
  "Accidental booking",
  "Other",
];

interface CancellationDialogProps {
  booking: any;
  userId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (refund: any) => void;
}

export default function CancellationDialog({
  booking,
  userId,
  isOpen,
  onClose,
  onSuccess,
}: CancellationDialogProps) {
  const [reason, setReason] = useState(PREDEFINED_REASONS[0]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [calcLoading, setCalcLoading] = useState(true);
  const [preview, setPreview] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && booking) {
      setError(null);
      setCalcLoading(true);
      Promise.all([
        previewRefund(booking.type, booking.createdAt, booking.date, booking.totalPrice),
        getCancellationPolicies().catch(() => []),
      ])
        .then(([data, policies]) => {
          setPreview(data || computeClientRefundEstimate(booking, policies));
        })
        .catch((err) => {
          console.error("Preview failed, using local policy estimate:", err);
          setPreview(computeClientRefundEstimate(booking, []));
        })
        .finally(() => {
          setCalcLoading(false);
        });
    }
  }, [isOpen, booking]);

  const handleConfirmCancel = async () => {
    if (!booking || !userId) return;
    setLoading(true);
    setError(null);
    try {
      const bookingRef = booking.id || booking.bookingId;
      const refund = await cancelBooking(userId, bookingRef, reason, notes);
      onSuccess(refund);
      onClose();
    } catch (err: any) {
      console.error("Cancellation error:", err);
      setError(typeof err === "string" ? err : err?.message || "Failed to cancel booking.");
    } finally {
      setLoading(false);
    }
  };

  if (!booking) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[550px] bg-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center text-red-600 space-x-2">
            <ShieldAlert className="w-5 h-5 text-red-600 mr-2" />
            Cancel {booking.type} Booking
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Booking summary banner */}
          <div className="bg-gray-50 p-3 rounded-lg border flex justify-between items-center text-sm">
            <div>
              <p className="font-semibold text-gray-800">
                Booking ID: {booking.id || booking.bookingId}
              </p>
              <p className="text-gray-500">
                Date: {booking.date} | Quantity: {booking.quantity}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Amount Paid</p>
              <p className="font-bold text-gray-900">
                ₹{Number(booking.totalPrice || 0).toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          {/* Refund Calculation Preview */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3.5 space-y-2">
            <h4 className="font-semibold text-blue-900 text-sm flex items-center">
              <DollarSign className="w-4 h-4 mr-1 text-blue-600" />
              Automated Refund Calculation
            </h4>

            {calcLoading ? (
              <p className="text-sm text-blue-600 animate-pulse">Calculating refund according to policy...</p>
            ) : preview ? (
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-gray-700">
                  <span>Reserved On:</span>
                  <span className="font-medium text-gray-900">
                    {booking.createdAt
                      ? new Date(booking.createdAt).toLocaleString("en-IN")
                      : booking.date || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Policy Applied:</span>
                  <span className="font-medium text-blue-800 text-right">{preview.policyApplied}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Refund Percentage:</span>
                  <span className="font-semibold text-green-700">{preview.refundPercentage}%</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>
                    Cancellation Deduction ({preview.deductionPercentage ?? Math.round((100 - (preview.refundPercentage || 0)) * 100) / 100}%):
                  </span>
                  <span className="font-medium text-red-600">
                    - ₹{Number(preview.cancellationFee || 0).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="border-t border-blue-200 pt-1.5 flex justify-between text-sm font-bold text-gray-900">
                  <span>Estimated Refund:</span>
                  <span className="text-green-700 text-base">
                    ₹{Number(preview.refundAmount || 0).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between items-center text-gray-700 pt-0.5">
                  <span>Initial Refund Status:</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-yellow-100 text-yellow-800">
                    Pending
                  </span>
                </div>
                <div className="flex items-center text-blue-700 text-[11px] pt-1">
                  <Clock className="w-3.5 h-3.5 mr-1" />
                  <span>Expected timeline: {preview.expectedTimeline}</span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-red-500">Could not calculate refund preview.</p>
            )}
          </div>

          {/* Predefined cancellation reasons */}
          <div className="space-y-1.5">
            <Label htmlFor="reason" className="text-sm font-medium text-gray-700">
              Reason for Cancellation <span className="text-red-500">*</span>
            </Label>
            <select
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              {PREDEFINED_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label htmlFor="notes" className="text-sm font-medium text-gray-700">
              Additional Notes (Optional)
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Provide any additional comments or context..."
              className="text-sm h-16 resize-none"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center text-sm text-red-700">
              <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-start space-x-2 p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
            <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0 text-amber-600 mt-0.5" />
            <span>
              Cancellation is permanent. Booked seats or rooms will be released immediately and cannot be recovered.
            </span>
          </div>

          {/* Actions */}
          <div className="flex space-x-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="flex-1"
            >
              Keep Booking
            </Button>
            <Button
              type="button"
              onClick={handleConfirmCancel}
              disabled={loading || calcLoading}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold"
            >
              {loading ? "Cancelling..." : "Confirm Cancellation"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
