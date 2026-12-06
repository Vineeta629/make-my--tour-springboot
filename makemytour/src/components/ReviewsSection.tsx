import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  Star,
  ThumbsUp,
  Flag,
  MessageSquare,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  Camera,
  Filter,
  ShieldAlert,
} from "lucide-react";
import {
  createReview,
  getReviews,
  getReviewSummary,
  markReviewHelpful,
  replyToReview,
  flagReview,
} from "@/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ReviewsSectionProps {
  targetType: "FLIGHT" | "HOTEL";
  targetId: string;
  targetName?: string;
}

const FLAG_REASONS = [
  "Inappropriate or offensive language",
  "Spam, advertisement or promotional content",
  "Fake or misleading review",
  "Hate speech or personal attack",
  "Off-topic or irrelevant",
];

export default function ReviewsSection({
  targetType,
  targetId,
  targetName,
}: ReviewsSectionProps) {
  const user = useSelector((state: any) => state.user.user);
  const [reviews, setReviews] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({
    averageRating: 0,
    totalCount: 0,
    breakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("newest");
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);

  // Write Review Modal state
  const [isWriteOpen, setIsWriteOpen] = useState(false);
  const [formRating, setFormRating] = useState(5);
  const [formHoverRating, setFormHoverRating] = useState(0);
  const [formTitle, setFormTitle] = useState("");
  const [formComment, setFormComment] = useState("");
  const [formPhotos, setFormPhotos] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Reply State
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replySubmitting, setReplySubmitting] = useState(false);

  // Flag Modal State
  const [flagModalReviewId, setFlagModalReviewId] = useState<string | null>(null);
  const [flagReason, setFlagReason] = useState(FLAG_REASONS[0]);
  const [flagSubmitting, setFlagSubmitting] = useState(false);

  // Image lightbox
  const [viewingPhoto, setViewingPhoto] = useState<string | null>(null);

  const loadData = async () => {
    if (!targetId) return;
    setLoading(true);
    try {
      const [revs, summ] = await Promise.all([
        getReviews(targetType, targetId, sortBy, ratingFilter || 0),
        getReviewSummary(targetType, targetId),
      ]);
      setReviews(revs || []);
      setSummary(summ || { averageRating: 0, totalCount: 0, breakdown: {} });
    } catch (err) {
      console.error("Failed to load reviews:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [targetType, targetId, sortBy, ratingFilter]);

  // Handle Photo Upload with validation (max 5MB, JPG/PNG/WEBP)
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    const maxSizeBytes = 5 * 1024 * 1024; // 5MB

    Array.from(files).forEach((file) => {
      if (!allowedTypes.includes(file.type)) {
        setFormError("Only JPG, PNG, and WEBP image formats are supported.");
        return;
      }
      if (file.size > maxSizeBytes) {
        setFormError("Photo exceeds maximum 5MB size limit.");
        return;
      }

      setFormError(null);
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setFormPhotos((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index: number) => {
    setFormPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setFormError("Please log in to submit a review.");
      return;
    }
    if (!formComment.trim()) {
      setFormError("Please write your review comment.");
      return;
    }

    setFormSubmitting(true);
    setFormError(null);
    try {
      await createReview({
        targetType,
        targetId,
        userId: user.id,
        userName: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email,
        userEmail: user.email,
        rating: formRating,
        title: formTitle.trim(),
        comment: formComment.trim(),
        photoUrls: formPhotos,
      });

      setIsWriteOpen(false);
      setFormTitle("");
      setFormComment("");
      setFormPhotos([]);
      setFormRating(5);
      loadData();
    } catch (err: any) {
      setFormError(typeof err === "string" ? err : err?.message || "Failed to submit review.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleHelpfulClick = async (reviewId: string) => {
    if (!user?.id) {
      alert("Please log in to mark reviews as helpful.");
      return;
    }
    try {
      const updated = await markReviewHelpful(reviewId, user.id);
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, helpfulCount: updated.helpfulCount, helpfulUserIds: updated.helpfulUserIds } : r))
      );
    } catch (err) {
      console.error("Failed to mark helpful:", err);
    }
  };

  const handleReplySubmit = async (reviewId: string) => {
    if (!user) {
      alert("Please log in to reply.");
      return;
    }
    if (!replyText.trim()) return;

    setReplySubmitting(true);
    try {
      const isAdmin = user.role?.toLowerCase() === "admin";
      const updated = await replyToReview(
        reviewId,
        user.id,
        `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email,
        replyText.trim(),
        isAdmin
      );
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, replies: updated.replies } : r))
      );
      setReplyText("");
      setActiveReplyId(null);
    } catch (err: any) {
      alert("Failed to submit reply: " + err);
    } finally {
      setReplySubmitting(false);
    }
  };

  const handleFlagSubmit = async () => {
    if (!flagModalReviewId || !user?.id) return;
    setFlagSubmitting(true);
    try {
      await flagReview(flagModalReviewId, user.id, flagReason);
      alert("Thank you. This review has been flagged for admin moderation.");
      setFlagModalReviewId(null);
      loadData();
    } catch (err) {
      alert("Failed to flag review.");
    } finally {
      setFlagSubmitting(false);
    }
  };

  const getRatingBadgeText = (score: number) => {
    if (score >= 4.5) return "Excellent";
    if (score >= 4.0) return "Very Good";
    if (score >= 3.0) return "Good";
    if (score >= 2.0) return "Fair";
    return "Poor";
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
      {/* Header and Summary Banner */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-6 border-b pb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center">
            <Star className="w-5 h-5 mr-2 text-yellow-500 fill-yellow-500" />
            Ratings & Reviews {targetName ? `for ${targetName}` : ""}
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Real feedback from verified travelers
          </p>
        </div>

        <Button
          onClick={() => {
            if (!user) {
              alert("Please log in to write a review.");
              return;
            }
            setIsWriteOpen(true);
          }}
          className="bg-red-600 hover:bg-red-700 text-white font-semibold"
        >
          Write a Review
        </Button>
      </div>

      {/* Ratings Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-gray-50 rounded-xl p-5 border">
        {/* Big Rating Score */}
        <div className="flex flex-col items-center justify-center text-center border-b md:border-b-0 md:border-r border-gray-200 pb-4 md:pb-0">
          <div className="text-4xl font-extrabold text-gray-900 flex items-baseline">
            {summary.averageRating > 0 ? summary.averageRating.toFixed(1) : "—"}
            <span className="text-lg text-gray-400 font-normal"> / 5</span>
          </div>
          <div className="flex items-center my-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-4 h-4 ${
                  star <= Math.round(summary.averageRating)
                    ? "text-yellow-400 fill-yellow-400"
                    : "text-gray-300"
                }`}
              />
            ))}
          </div>
          <p className="font-semibold text-gray-800 text-sm">
            {summary.totalCount > 0 ? getRatingBadgeText(summary.averageRating) : "No reviews yet"}
          </p>
          <p className="text-xs text-gray-500">Based on {summary.totalCount} traveler reviews</p>
        </div>

        {/* Star Rating Breakdown Bars */}
        <div className="md:col-span-2 space-y-2 flex flex-col justify-center text-xs">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = summary.breakdown?.[stars] || 0;
            const pct = summary.totalCount > 0 ? Math.round((count / summary.totalCount) * 100) : 0;
            return (
              <div key={stars} className="flex items-center space-x-2">
                <span className="w-12 text-gray-600 font-medium">{stars} Stars</span>
                <div className="flex-1 bg-gray-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-yellow-400 h-full rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-8 text-right font-semibold text-gray-700">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sorting & Filter Controls */}
      <div className="flex flex-wrap justify-between items-center gap-3 pt-2">
        {/* Star filters */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-gray-500 mr-1 flex items-center">
            <Filter className="w-3.5 h-3.5 mr-1" /> Filter:
          </span>
          <button
            onClick={() => setRatingFilter(null)}
            className={`px-3 py-1 rounded-full border transition-all ${
              ratingFilter === null
                ? "bg-gray-900 text-white border-gray-900"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
            }`}
          >
            All
          </button>
          {[5, 4, 3, 2, 1].map((star) => (
            <button
              key={star}
              onClick={() => setRatingFilter(ratingFilter === star ? null : star)}
              className={`px-2.5 py-1 rounded-full border flex items-center space-x-1 transition-all ${
                ratingFilter === star
                  ? "bg-yellow-500 text-white border-yellow-500 font-bold"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
              }`}
            >
              <span>{star}</span>
              <Star className="w-3 h-3 fill-current" />
            </button>
          ))}
        </div>

        {/* Sort by dropdown */}
        <div className="flex items-center space-x-2 text-xs">
          <span className="text-gray-500">Sort By:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border rounded-lg px-2.5 py-1.5 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option value="newest">Newest First</option>
            <option value="highest">Highest Rated</option>
            <option value="lowest">Lowest Rated</option>
            <option value="helpful">Most Helpful</option>
          </select>
        </div>
      </div>

      {/* Reviews List */}
      {loading ? (
        <p className="text-center py-10 text-gray-500 text-sm">Loading verified reviews...</p>
      ) : reviews.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed">
          <Star className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-700 font-semibold text-sm">No reviews found</p>
          <p className="text-xs text-gray-400 mt-1">Be the first to share your experience!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => {
            const hasUserMarkedHelpful =
              user?.id && rev.helpfulUserIds && rev.helpfulUserIds.includes(user.id);

            return (
              <div
                key={rev.id}
                className="border border-gray-200 rounded-xl p-5 hover:border-gray-300 transition-all bg-white space-y-3"
              >
                {/* Reviewer Header */}
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-full bg-red-100 text-red-600 font-bold flex items-center justify-center text-sm">
                      {rev.userName ? rev.userName.charAt(0).toUpperCase() : "U"}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-sm text-gray-900">{rev.userName}</span>
                        <span className="inline-flex items-center text-[10px] text-green-700 bg-green-50 px-1.5 py-0.5 rounded font-medium">
                          <CheckCircle2 className="w-3 h-3 mr-0.5 text-green-600" /> Verified
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400">
                        {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }) : ""}
                      </p>
                    </div>
                  </div>

                  {/* Stars Badge */}
                  <div className="flex items-center bg-green-700 text-white px-2 py-0.5 rounded text-xs font-bold">
                    <span>{rev.rating}</span>
                    <Star className="w-3 h-3 ml-1 fill-white" />
                  </div>
                </div>

                {/* Review Title & Comment */}
                {rev.title && <h4 className="font-bold text-gray-900 text-sm">{rev.title}</h4>}
                <p className="text-sm text-gray-700 whitespace-pre-line">{rev.comment}</p>

                {/* Photo Gallery */}
                {rev.photoUrls && rev.photoUrls.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {rev.photoUrls.map((photo: string, idx: number) => (
                      <div
                        key={idx}
                        onClick={() => setViewingPhoto(photo)}
                        className="relative w-16 h-16 rounded-lg overflow-hidden border cursor-pointer hover:opacity-90 transition-opacity"
                      >
                        <img src={photo} alt="User review upload" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions: Helpful, Reply, Flag */}
                <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-500">
                  <div className="flex items-center space-x-4">
                    <button
                      type="button"
                      onClick={() => handleHelpfulClick(rev.id)}
                      className={`flex items-center space-x-1.5 transition-colors ${
                        hasUserMarkedHelpful
                          ? "text-blue-600 font-bold"
                          : "text-gray-500 hover:text-gray-900"
                      }`}
                    >
                      <ThumbsUp className={`w-3.5 h-3.5 ${hasUserMarkedHelpful ? "fill-blue-600" : ""}`} />
                      <span>Helpful ({rev.helpfulCount || 0})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setActiveReplyId(activeReplyId === rev.id ? null : rev.id)
                      }
                      className="flex items-center space-x-1 hover:text-gray-900 transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Reply ({rev.replies?.length || 0})</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        alert("Please log in to report a review.");
                        return;
                      }
                      setFlagModalReviewId(rev.id);
                    }}
                    className="flex items-center space-x-1 text-gray-400 hover:text-red-600 transition-colors"
                    title="Flag inappropriate review"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Report</span>
                  </button>
                </div>

                {/* Replies Thread */}
                {rev.replies && rev.replies.length > 0 && (
                  <div className="bg-gray-50 rounded-lg p-3 space-y-2 text-xs border border-gray-100 mt-2">
                    {rev.replies.map((reply: any) => (
                      <div key={reply.id} className="border-b last:border-b-0 pb-2 last:pb-0">
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-gray-900">{reply.userName}</span>
                          {(reply.isAdmin || reply.admin) && (
                            <span className="bg-blue-600 text-white text-[9px] px-1.5 py-0.2 rounded font-bold uppercase">
                              Official Response
                            </span>
                          )}
                          <span className="text-[10px] text-gray-400">
                            {reply.createdAt ? new Date(reply.createdAt).toLocaleDateString() : ""}
                          </span>
                        </div>
                        <p className="text-gray-700 mt-1">{reply.comment}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Reply Input Form */}
                {activeReplyId === rev.id && (
                  <div className="flex gap-2 pt-2">
                    <Input
                      type="text"
                      placeholder="Write your reply..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="text-xs h-9"
                    />
                    <Button
                      size="sm"
                      onClick={() => handleReplySubmit(rev.id)}
                      disabled={replySubmitting || !replyText.trim()}
                      className="h-9 text-xs bg-gray-900 text-white"
                    >
                      {replySubmitting ? "..." : "Send"}
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Write Review Modal */}
      <Dialog open={isWriteOpen} onOpenChange={setIsWriteOpen}>
        <DialogContent className="sm:max-w-[550px] bg-white max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center">
              <Star className="w-5 h-5 text-yellow-500 fill-yellow-500 mr-2" />
              Write a Review
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleReviewSubmit} className="space-y-4 py-2">
            {/* Interactive Star Rating */}
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-gray-700">Overall Rating *</Label>
              <div className="flex items-center space-x-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setFormHoverRating(star)}
                    onMouseLeave={() => setFormHoverRating(0)}
                    onClick={() => setFormRating(star)}
                    className="p-1 focus:outline-none"
                  >
                    <Star
                      className={`w-7 h-7 transition-colors ${
                        star <= (formHoverRating || formRating)
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-semibold text-gray-600 ml-2">
                  {getRatingBadgeText(formHoverRating || formRating)} ({formHoverRating || formRating}/5)
                </span>
              </div>
            </div>

            {/* Review Title */}
            <div className="space-y-1">
              <Label htmlFor="revTitle" className="text-xs font-semibold text-gray-700">
                Headline / Title
              </Label>
              <Input
                id="revTitle"
                placeholder="Summarize your experience (e.g. Smooth flight, exceptional hospitality)"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="text-xs"
              />
            </div>

            {/* Review Comment */}
            <div className="space-y-1">
              <Label htmlFor="revComment" className="text-xs font-semibold text-gray-700">
                Detailed Review *
              </Label>
              <Textarea
                id="revComment"
                rows={4}
                required
                placeholder="What did you like or dislike? How was the service, cleanliness, or punctuality?"
                value={formComment}
                onChange={(e) => setFormComment(e.target.value)}
                className="text-xs"
              />
            </div>

            {/* Photo Upload with Validation */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-gray-700 flex items-center justify-between">
                <span>Add Photos (Optional)</span>
                <span className="text-[10px] text-gray-400">Max 5MB each (JPG, PNG, WEBP)</span>
              </Label>

              <div className="flex flex-wrap items-center gap-2">
                {formPhotos.map((photo, i) => (
                  <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border">
                    <img src={photo} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(i)}
                      className="absolute top-0.5 right-0.5 bg-black/60 text-white rounded-full p-0.5 hover:bg-black"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}

                {formPhotos.length < 5 && (
                  <label className="w-16 h-16 border-2 border-dashed border-gray-300 hover:border-gray-400 rounded-lg flex flex-col items-center justify-center cursor-pointer text-gray-400 hover:text-gray-600 transition-colors">
                    <Camera className="w-5 h-5 mb-0.5" />
                    <span className="text-[9px]">Add</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      multiple
                      className="hidden"
                      onChange={handlePhotoUpload}
                    />
                  </label>
                )}
              </div>
            </div>

            {formError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center">
                <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="flex space-x-3 pt-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1 text-xs"
                onClick={() => setIsWriteOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={formSubmitting}
                className="flex-1 text-xs bg-red-600 hover:bg-red-700 text-white font-semibold"
              >
                {formSubmitting ? "Submitting..." : "Submit Review"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Flag Report Modal */}
      {flagModalReviewId && (
        <Dialog open={!!flagModalReviewId} onOpenChange={() => setFlagModalReviewId(null)}>
          <DialogContent className="sm:max-w-[420px] bg-white">
            <DialogHeader>
              <DialogTitle className="text-base font-bold flex items-center text-red-600">
                <ShieldAlert className="w-5 h-5 mr-2" />
                Report Inappropriate Review
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-3 py-2 text-xs">
              <p className="text-gray-600">
                Why are you reporting this review? Our team will review flagged content promptly.
              </p>
              <select
                value={flagReason}
                onChange={(e) => setFlagReason(e.target.value)}
                className="w-full border rounded-lg p-2 bg-white text-xs"
              >
                {FLAG_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>

              <div className="flex space-x-2 pt-3">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 text-xs"
                  onClick={() => setFlagModalReviewId(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  disabled={flagSubmitting}
                  onClick={handleFlagSubmit}
                  className="flex-1 text-xs bg-red-600 hover:bg-red-700 text-white font-semibold"
                >
                  {flagSubmitting ? "Reporting..." : "Submit Report"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Lightbox photo viewer */}
      {viewingPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setViewingPhoto(null)}
        >
          <div className="relative max-w-3xl max-h-[90vh]">
            <img src={viewingPhoto} alt="Review attachment" className="max-w-full max-h-[85vh] rounded-lg shadow-2xl object-contain" />
            <button
              onClick={() => setViewingPhoto(null)}
              className="absolute top-2 right-2 bg-black/70 text-white p-1.5 rounded-full hover:bg-black"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
