package com.makemytrip.makemytrip.repositories;

import com.makemytrip.makemytrip.models.DynamicPricingRule;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface DynamicPricingRuleRepository
        extends MongoRepository<DynamicPricingRule, String> {

    List<DynamicPricingRule> findByTypeAndActiveTrue(String type);

    List<DynamicPricingRule> findByActiveTrue();
}