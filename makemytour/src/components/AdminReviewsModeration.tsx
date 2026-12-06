import React, { useEffect, useState } from "react";
import { getFlaggedReviews, dismissReviewFlag, deleteReview } from "@/api";
import { ShieldAlert, Star, Trash2, CheckCircle, RefreshCw, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AdminReviewsModeration() {
  const [flaggedReviews, setFlaggedReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFlaggedReviews = async () => {
    setLoading(true);
    try {
      const data = await getFlaggedReviews();
      setFlaggedReviews(data || []);
    } catch (err) {
      console.error("Failed to load flagged reviews:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFlaggedReviews();
  }, []);

  const handleDismiss = async (reviewId: string) => {
    try {
      await dismissReviewFlag(reviewId);
      alert("Flag dismissed. The review remains published.");
      loadFlaggedReviews();
    } catch (err) {
      alert("Failed to dismiss flag.");
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (!confirm("Are you sure you want to permanently delete this inappropriate review?")) return;
    try {
      await deleteReview(reviewId);
      alert("Review has been permanently removed.");
      loadFlaggedReviews();
    } catch (err) {
      alert("Failed to delete review.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl border">
        <div>
          <h3 className="text-lg font-bold text-gray-900 flex items-center">
            <ShieldAlert className="w-5 h-5 mr-2 text-red-600" />
            Review Moderation Queue
          </h3>
          <p className="text-xs text-gray-500">
            Review user-flagged content for policy violations, harassment, or spam.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-xs bg-red-100 text-red-800 font-bold px-2.5 py-1 rounded-full">
            {flaggedReviews.length} Flagged
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={loadFlaggedReviews}
            disabled={loading}
            className="flex items-center space-x-1 text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {loading ? (
        <p className="text-center py-10 text-gray-500 text-sm">Loading flagged reviews...</p>
      ) : flaggedReviews.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-dashed">
          <CheckCircle className="w-10 h-10 text-green-500 mx-auto mb-2" />
          <p className="text-gray-800 font-bold text-sm">All Clean!</p>
          <p className="text-xs text-gray-400 mt-1">There are no flagged reviews awaiting moderation.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Target</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Rating & Content</TableHead>
                <TableHead>Flag Reason</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {flaggedReviews.map((rev) => (
                <TableRow key={rev.id}>
                  <TableCell>
                    <span className="inline-block text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 mb-1">
                      {rev.targetType}
                    </span>
                    <p className="text-xs font-mono text-gray-600">{rev.targetId}</p>
                  </TableCell>

                  <TableCell>
                    <p className="text-xs font-semibold text-gray-900">{rev.userName}</p>
                    <p className="text-[11px] text-gray-400">{rev.userEmail}</p>
                  </TableCell>

                  <TableCell className="max-w-xs">
                    <div className="flex items-center space-x-1 text-yellow-500 mb-1">
                      {[...Array(rev.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-current" />
                      ))}
                    </div>
                    {rev.title && <p className="font-bold text-xs text-gray-800">{rev.title}</p>}
                    <p className="text-xs text-gray-600 line-clamp-2">{rev.comment}</p>
                    {rev.photoUrls && rev.photoUrls.length > 0 && (
                      <span className="text-[10px] text-blue-600 mt-1 inline-block">
                        📷 {rev.photoUrls.length} photo(s) attached
                      </span>
                    )}
                  </TableCell>

                  <TableCell>
                    <div className="flex items-start text-xs text-red-700 bg-red-50 p-2 rounded-lg border border-red-100">
                      <AlertTriangle className="w-3.5 h-3.5 mr-1.5 flex-shrink-0 mt-0.5" />
                      <span>{rev.flagReason || "Flagged by community"}</span>
                    </div>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs text-gray-700 hover:bg-gray-100"
                        onClick={() => handleDismiss(rev.id)}
                        title="Dismiss flag and keep review published"
                      >
                        Keep Review
                      </Button>
                      <Button
                        size="sm"
                        className="h-8 text-xs bg-red-600 hover:bg-red-700 text-white"
                        onClick={() => handleDelete(rev.id)}
                        title="Permanently remove abusive review"
                      >
                        <Trash2 className="w-3 h-3 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
