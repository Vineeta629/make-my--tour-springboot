package com.makemytrip.makemytrip.services;

import com.makemytrip.makemytrip.models.PriceFreeze;
import com.makemytrip.makemytrip.repositories.PriceFreezeRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class PriceFreezeService {

    @Autowired
    private PriceFreezeRepository freezeRepository;

    public PriceFreeze createFreeze(
            String userId,
            String type,
            String targetId,
            double currentPrice,
            int durationMinutes
    ) {
        if (userId == null || userId.trim().isEmpty()
                || type == null || type.trim().isEmpty()
                || targetId == null || targetId.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "User ID, type, and target ID are required"
            );
        }
        if (currentPrice <= 0 || durationMinutes <= 0) {
            throw new IllegalArgumentException(
                    "Price and duration must be greater than zero"
            );
        }

        String normalizedType = type.trim().toUpperCase();

        // Check whether the user already has an active freeze
        // for the same Flight or Hotel.
        List<PriceFreeze> existingFreezes =
                freezeRepository
                        .findByUserIdAndTargetIdAndTypeAndActiveTrue(
                                userId, targetId, normalizedType
                        );

        LocalDateTime now = LocalDateTime.now();

        for (PriceFreeze existing : existingFreezes) {
            if (existing.getExpiresAt() != null &&
                    existing.getExpiresAt().isAfter(now)) {
                // Return existing active freeze instead of failing with an error
                return existing;
            }

            existing.setActive(false);
            freezeRepository.save(existing);
        }

        PriceFreeze freeze = new PriceFreeze();
        freeze.setUserId(userId);
        freeze.setType(normalizedType);
        freeze.setTargetId(targetId);
        freeze.setLockedPrice(currentPrice);
        freeze.setCreatedAt(now);
        freeze.setExpiresAt(now.plusMinutes(durationMinutes));
        freeze.setActive(true);

        return freezeRepository.save(freeze);
    }

    public Optional<PriceFreeze> getValidFreeze(
            String userId,
            String targetId,
            String type
    ) {
        if (userId == null || targetId == null || type == null) {
            return Optional.empty();
        }
        String normalizedType = type.trim().toUpperCase();

        List<PriceFreeze> freezes =
                freezeRepository
                        .findByUserIdAndTargetIdAndTypeAndActiveTrue(
                                userId, targetId, normalizedType
                        );

        LocalDateTime now = LocalDateTime.now();

        for (PriceFreeze freeze : freezes) {
            if (freeze.getExpiresAt() != null &&
                    freeze.getExpiresAt().isAfter(now)) {
                return Optional.of(freeze);
            }

            freeze.setActive(false);
            freezeRepository.save(freeze);
        }

        return Optional.empty();
    }
}