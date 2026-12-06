import React, { useEffect, useState } from "react";
import { getUserRefunds } from "@/api";
import { RefreshCw, CheckCircle2, Clock, AlertTriangle, XCircle, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RefundHistoryProps {
  userId: string;
}

export default function RefundHistory({ userId }: RefundHistoryProps) {
  const [refunds, setRefunds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRefunds = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await getUserRefunds(userId);
      setRefunds(data || []);
    } catch (err) {
      console.error("Failed to load user refunds:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRefunds();
  }, [userId]);

  const getStatusBadge = (status: string) => {
    switch (status?.toUpperCase()) {
      case "COMPLETED":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-green-600" />
            Completed
          </span>
        );
      case "PROCESSED":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
            <Clock className="w-3.5 h-3.5 mr-1 text-blue-600" />
            Processed
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">
            <XCircle className="w-3.5 h-3.5 mr-1 text-red-600" />
            Rejected
          </span>
        );
      case "PENDING":
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
            <Clock className="w-3.5 h-3.5 mr-1 text-yellow-600" />
            Pending
          </span>
        );
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Cancellations & Refunds</h2>
          <p className="text-sm text-gray-500">Track your refund requests and settlement statuses</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadRefunds}
          disabled={loading}
          className="flex items-center space-x-1"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </Button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-gray-500">Loading cancellation and refund history...</div>
      ) : refunds.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-gray-500 mb-1">No cancellations or refund requests found.</p>
          <p className="text-xs text-gray-400">Any cancelled flight or hotel bookings will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {refunds.map((refund: any) => (
            <div
              key={refund.id}
              className="border border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-all bg-white"
            >
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-gray-900">{refund.refundReference}</span>
                    <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-medium">
                      {refund.bookingType}
                    </span>
                    {getStatusBadge(refund.status)}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Booking Ref: <span className="font-medium text-gray-700">{refund.bookingReference}</span> •
                    Cancelled: {refund.cancellationDate ? new Date(refund.cancellationDate).toLocaleString("en-IN") : "N/A"}
                  </p>
                </div>
                <div className="sm:text-right">
                  <p className="text-xs text-gray-500">Refund Amount</p>
                  <p className="text-lg font-bold text-green-700">
                    ₹{Number(refund.refundAmount || 0).toLocaleString("en-IN")}
                  </p>
                  <p className="text-xs text-gray-400">
                    ({refund.refundPercentage}% of ₹{Number(refund.originalAmount || 0).toLocaleString("en-IN")})
                  </p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-3 text-xs space-y-1.5 border border-gray-100">
                <div className="flex justify-between">
                  <span className="text-gray-500">Reason:</span>
                  <span className="font-medium text-gray-800">{refund.reason}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Policy:</span>
                  <span className="font-medium text-gray-800">{refund.policyApplied}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Cancellation Deduction:</span>
                  <span className="font-medium text-red-600">
                    ₹{Number(refund.cancellationFee || 0).toLocaleString("en-IN")} ({Math.max(0, 100 - Number(refund.refundPercentage || 0))}%)
                  </span>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-1.5">
                  <span className="text-gray-500">Timeline / Settlement:</span>
                  <span className="font-semibold text-blue-700">
                    {refund.status === "COMPLETED"
                      ? `Completed on ${refund.completedAt ? new Date(refund.completedAt).toLocaleDateString("en-IN") : "Recently"}`
                      : refund.status === "PROCESSED"
                      ? "Processed. Credit in 1-2 business days."
                      : refund.expectedTimeline || "5-7 business days"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
