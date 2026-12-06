package com.makemytrip.makemytrip.controllers;

import com.makemytrip.makemytrip.models.Review;
import com.makemytrip.makemytrip.services.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/reviews")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @PostMapping
    public ResponseEntity<?> addReview(@RequestBody Review review) {
        try {
            Review created = reviewService.addReview(review);
            return ResponseEntity.ok(created);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{targetType}/{targetId}")
    public ResponseEntity<List<Review>> getReviews(
            @PathVariable String targetType,
            @PathVariable String targetId,
            @RequestParam(required = false, defaultValue = "newest") String sortBy,
            @RequestParam(required = false) Integer ratingFilter
    ) {
        return ResponseEntity.ok(reviewService.getReviews(targetType, targetId, sortBy, ratingFilter));
    }

    @GetMapping("/{targetType}/{targetId}/summary")
    public ResponseEntity<Map<String, Object>> getSummary(
            @PathVariable String targetType,
            @PathVariable String targetId
    ) {
        return ResponseEntity.ok(reviewService.getSummary(targetType, targetId));
    }

    @PostMapping("/{reviewId}/helpful")
    public ResponseEntity<?> toggleHelpful(
            @PathVariable String reviewId,
            @RequestParam String userId
    ) {
        try {
            return ResponseEntity.ok(reviewService.toggleHelpful(reviewId, userId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    public static class ReplyRequest {
        private String userId;
        private String userName;
        private String comment;
        private boolean isAdmin = false;

        public String getUserId() {
            return userId;
        }

        public void setUserId(String userId) {
            this.userId = userId;
        }

        public String getUserName() {
            return userName;
        }

        public void setUserName(String userName) {
            this.userName = userName;
        }

        public String getComment() {
            return comment;
        }

        public void setComment(String comment) {
            this.comment = comment;
        }

        public boolean isAdmin() {
            return isAdmin;
        }

        public void setAdmin(boolean admin) {
            isAdmin = admin;
        }
    }

    @PostMapping("/{reviewId}/reply")
    public ResponseEntity<?> addReply(
            @PathVariable String reviewId,
            @RequestBody ReplyRequest req
    ) {
        try {
            Review updated = reviewService.addReply(reviewId, req.getUserId(), req.getUserName(), req.getComment(), req.isAdmin());
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/{reviewId}/flag")
    public ResponseEntity<?> flagReview(
            @PathVariable String reviewId,
            @RequestParam String userId,
            @RequestParam(required = false, defaultValue = "Inappropriate content") String reason
    ) {
        try {
            return ResponseEntity.ok(reviewService.flagReview(reviewId, userId, reason));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/admin/flagged")
    public ResponseEntity<List<Review>> getFlaggedReviews() {
        return ResponseEntity.ok(reviewService.getFlaggedReviews());
    }

    @PutMapping("/admin/{reviewId}/dismiss")
    public ResponseEntity<?> dismissFlag(@PathVariable String reviewId) {
        try {
            return ResponseEntity.ok(reviewService.dismissFlag(reviewId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/admin/{reviewId}")
    public ResponseEntity<?> deleteReview(@PathVariable String reviewId) {
        try {
            reviewService.deleteReview(reviewId);
            return ResponseEntity.ok(Map.of("message", "Review deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
