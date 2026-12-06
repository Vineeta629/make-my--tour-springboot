package com.makemytrip.makemytrip.repositories;

import com.makemytrip.makemytrip.models.Refund;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RefundRepository extends MongoRepository<Refund, String> {
    List<Refund> findByUserIdOrderByCancellationDateDesc(String userId);
    List<Refund> findByStatusOrderByCancellationDateDesc(String status);
    List<Refund> findAllByOrderByCancellationDateDesc();
    Optional<Refund> findByBookingReference(String bookingReference);
    boolean existsByBookingReferenceAndStatusIn(String bookingReference, List<String> statuses);
}
