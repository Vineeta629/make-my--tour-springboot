package com.makemytrip.makemytrip.services;

import com.makemytrip.makemytrip.models.Review;
import com.makemytrip.makemytrip.repositories.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    public Review addReview(Review review) {
        if (review.getRating() < 1 || review.getRating() > 5) {
            throw new RuntimeException("Rating must be between 1 and 5 stars.");
        }
        if (review.getTargetType() == null || review.getTargetId() == null) {
            throw new RuntimeException("Target type and ID are required.");
        }
        if (review.getUserId() == null || review.getUserId().trim().isEmpty()) {
            throw new RuntimeException("User authentication required to submit a review.");
        }
        if (review.getComment() == null || review.getComment().trim().isEmpty()) {
            throw new RuntimeException("Review comment cannot be empty.");
        }

        // Prevent duplicate review from same user for the same flight/hotel
        if (reviewRepository.existsByTargetTypeAndTargetIdAndUserId(
                review.getTargetType().toUpperCase(),
                review.getTargetId(),
                review.getUserId())) {
            throw new RuntimeException("You have already submitted a review for this item.");
        }

        review.setTargetType(review.getTargetType().toUpperCase());
        review.setCreatedAt(LocalDateTime.now().toString());
        review.setHelpfulCount(0);
        review.setHelpfulUserIds(new ArrayList<>());
        review.setFlagged(false);
        review.setReplies(new ArrayList<>());

        return reviewRepository.save(review);
    }

    public List<Review> getReviews(String targetType, String targetId, String sortBy, Integer ratingFilter) {
        List<Review> reviews = reviewRepository.findByTargetTypeAndTargetId(
                targetType.toUpperCase(), targetId);

        // Filter by rating if specified
        if (ratingFilter != null && ratingFilter >= 1 && ratingFilter <= 5) {
            reviews = reviews.stream()
                    .filter(r -> r.getRating() == ratingFilter)
                    .toList();
        }

        List<Review> modifiable = new ArrayList<>(reviews);

        // Sort
        if ("highest".equalsIgnoreCase(sortBy)) {
            modifiable.sort((a, b) -> Integer.compare(b.getRating(), a.getRating()));
        } else if ("lowest".equalsIgnoreCase(sortBy)) {
            modifiable.sort(Comparator.comparingInt(Review::getRating));
        } else if ("helpful".equalsIgnoreCase(sortBy)) {
            modifiable.sort((a, b) -> Integer.compare(b.getHelpfulCount(), a.getHelpfulCount()));
        } else {
            // Default "newest"
            modifiable.sort((a, b) -> {
                String d1 = a.getCreatedAt() != null ? a.getCreatedAt() : "";
                String d2 = b.getCreatedAt() != null ? b.getCreatedAt() : "";
                return d2.compareTo(d1);
            });
        }

        return modifiable;
    }

    public Map<String, Object> getSummary(String targetType, String targetId) {
        List<Review> reviews = reviewRepository.findByTargetTypeAndTargetId(
                targetType.toUpperCase(), targetId);

        int totalCount = reviews.size();
        double sum = 0;
        Map<Integer, Integer> breakdown = new HashMap<>();
        for (int i = 1; i <= 5; i++) breakdown.put(i, 0);

        for (Review r : reviews) {
            sum += r.getRating();
            breakdown.put(r.getRating(), breakdown.getOrDefault(r.getRating(), 0) + 1);
        }

        double averageRating = totalCount > 0 ? (sum / totalCount) : 0.0;
        double roundedAvg = Math.round(averageRating * 10.0) / 10.0;

        Map<String, Object> summary = new HashMap<>();
        summary.put("averageRating", roundedAvg);
        summary.put("totalCount", totalCount);
        summary.put("breakdown", breakdown);
        return summary;
    }

    public Review toggleHelpful(String reviewId, String userId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found with id: " + reviewId));

        List<String> helpfulUsers = review.getHelpfulUserIds();
        if (helpfulUsers == null) {
            helpfulUsers = new ArrayList<>();
        }

        if (helpfulUsers.contains(userId)) {
            helpfulUsers.remove(userId);
            review.setHelpfulCount(Math.max(0, review.getHelpfulCount() - 1));
        } else {
            helpfulUsers.add(userId);
            review.setHelpfulCount(review.getHelpfulCount() + 1);
        }

        review.setHelpfulUserIds(helpfulUsers);
        return reviewRepository.save(review);
    }

    public Review addReply(String reviewId, String userId, String userName, String comment, boolean isAdmin) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found with id: " + reviewId));

        Review.ReviewReply reply = new Review.ReviewReply(
                UUID.randomUUID().toString(),
                userId,
                userName != null ? userName : "User",
                comment,
                LocalDateTime.now().toString(),
                isAdmin
        );

        List<Review.ReviewReply> replies = review.getReplies();
        if (replies == null) {
            replies = new ArrayList<>();
        }
        replies.add(reply);
        review.setReplies(replies);

        return reviewRepository.save(review);
    }

    public Review flagReview(String reviewId, String userId, String reason) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found with id: " + reviewId));

        review.setFlagged(true);
        review.setFlagReason(reason != null ? reason : "Inappropriate content");
        review.setFlaggedByUserId(userId);
        return reviewRepository.save(review);
    }

    public List<Review> getFlaggedReviews() {
        return reviewRepository.findByIsFlaggedTrueOrderByCreatedAtDesc();
    }

    public Review dismissFlag(String reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found with id: " + reviewId));

        review.setFlagged(false);
        review.setFlagReason(null);
        review.setFlaggedByUserId(null);
        return reviewRepository.save(review);
    }

    public void deleteReview(String reviewId) {
        reviewRepository.deleteById(reviewId);
    }
}
