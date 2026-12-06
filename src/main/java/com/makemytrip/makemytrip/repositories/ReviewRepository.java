package com.makemytrip.makemytrip.repositories;

import com.makemytrip.makemytrip.models.Review;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends MongoRepository<Review, String> {
    List<Review> findByTargetTypeAndTargetId(String targetType, String targetId);
    List<Review> findByUserIdOrderByCreatedAtDesc(String userId);
    List<Review> findByIsFlaggedTrueOrderByCreatedAtDesc();
    boolean existsByTargetTypeAndTargetIdAndUserId(String targetType, String targetId, String userId);
}
