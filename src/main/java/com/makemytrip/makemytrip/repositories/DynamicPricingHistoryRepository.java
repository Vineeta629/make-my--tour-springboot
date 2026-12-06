package com.makemytrip.makemytrip.repositories;

import com.makemytrip.makemytrip.models.DynamicPricingHistory;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface DynamicPricingHistoryRepository
        extends MongoRepository<DynamicPricingHistory, String> {

    List<DynamicPricingHistory> findByTypeAndTargetIdOrderByUpdatedAtAsc(
            String type, String targetId
    );
}