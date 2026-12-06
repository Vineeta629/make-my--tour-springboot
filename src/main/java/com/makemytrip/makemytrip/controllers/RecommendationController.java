package com.makemytrip.makemytrip.controllers;

import com.makemytrip.makemytrip.models.RecommendationFeedback;
import com.makemytrip.makemytrip.services.RecommendationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/recommendations")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class RecommendationController {

    @Autowired
    private RecommendationService recommendationService;

    @GetMapping("/flights")
    public ResponseEntity<List<RecommendationService.RecommendationDTO>> getFlightRecommendations(
            @RequestParam(required = false) String userId
    ) {
        return ResponseEntity.ok(recommendationService.getFlightRecommendations(userId));
    }

    @GetMapping("/hotels")
    public ResponseEntity<List<RecommendationService.RecommendationDTO>> getHotelRecommendations(
            @RequestParam(required = false) String userId
    ) {
        return ResponseEntity.ok(recommendationService.getHotelRecommendations(userId));
    }

    @GetMapping("/destinations")
    public ResponseEntity<List<RecommendationService.RecommendationDTO>> getDestinationRecommendations(
            @RequestParam(required = false) String userId
    ) {
        return ResponseEntity.ok(recommendationService.getDestinationRecommendations(userId));
    }

    public static class FeedbackRequest {
        private String userId;
        private String targetType;
        private String targetId;
        private String feedback; // "HELPFUL" or "IRRELEVANT"
        private String reason;

        public String getUserId() {
            return userId;
        }

        public void setUserId(String userId) {
            this.userId = userId;
        }

        public String getTargetType() {
            return targetType;
        }

        public void setTargetType(String targetType) {
            this.targetType = targetType;
        }

        public String getTargetId() {
            return targetId;
        }

        public void setTargetId(String targetId) {
            this.targetId = targetId;
        }

        public String getFeedback() {
            return feedback;
        }

        public void setFeedback(String feedback) {
            this.feedback = feedback;
        }

        public String getReason() {
            return reason;
        }

        public void setReason(String reason) {
            this.reason = reason;
        }
    }

    @PostMapping("/feedback")
    public ResponseEntity<?> recordFeedback(@RequestBody FeedbackRequest req) {
        try {
            RecommendationFeedback recorded = recommendationService.recordFeedback(
                    req.getUserId(),
                    req.getTargetType(),
                    req.getTargetId(),
                    req.getFeedback(),
                    req.getReason()
            );
            return ResponseEntity.ok(recorded);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/feedback/{userId}")
    public ResponseEntity<List<RecommendationFeedback>> getUserFeedback(@PathVariable String userId) {
        return ResponseEntity.ok(recommendationService.getUserFeedback(userId));
    }
}
