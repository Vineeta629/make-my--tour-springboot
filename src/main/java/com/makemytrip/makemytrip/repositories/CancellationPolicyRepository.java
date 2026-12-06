package com.makemytrip.makemytrip.repositories;

import com.makemytrip.makemytrip.models.CancellationPolicy;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CancellationPolicyRepository extends MongoRepository<CancellationPolicy, String> {
    List<CancellationPolicy> findByTypeAndActiveTrue(String type);
    List<CancellationPolicy> findByActiveTrue();
}
