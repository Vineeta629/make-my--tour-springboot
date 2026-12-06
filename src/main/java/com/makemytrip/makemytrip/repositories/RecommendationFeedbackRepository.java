package com.makemytrip.makemytrip.repositories;

import com.makemytrip.makemytrip.models.RecommendationFeedback;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RecommendationFeedbackRepository extends MongoRepository<RecommendationFeedback, String> {
    List<RecommendationFeedback> findByUserId(String userId);
    List<RecommendationFeedback> findByUserIdAndTargetType(String userId, String targetType);
    Optional<RecommendationFeedback> findByUserIdAndTargetId(String userId, String targetId);
    void deleteByUserIdAndTargetId(String userId, String targetId);
}
