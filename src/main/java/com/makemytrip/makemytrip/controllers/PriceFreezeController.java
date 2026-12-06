package com.makemytrip.makemytrip.controllers;

import com.makemytrip.makemytrip.models.PriceFreeze;
import com.makemytrip.makemytrip.services.PriceFreezeService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/price-freeze")
@CrossOrigin(origins = "*")
public class PriceFreezeController {

    @Autowired
    private PriceFreezeService freezeService;

    @PostMapping
    public ResponseEntity<?> createFreeze(
            @RequestParam String userId,
            @RequestParam String type,
            @RequestParam String targetId,
            @RequestParam double currentPrice,
            @RequestParam int durationMinutes
    ) {
        try {
            return ResponseEntity.ok(
                    freezeService.createFreeze(
                            userId,
                            type,
                            targetId,
                            currentPrice,
                            durationMinutes
                    )
            );
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping
    public Optional<PriceFreeze> getFreeze(
            @RequestParam String userId,
            @RequestParam String type,
            @RequestParam String targetId
    ) {
        return freezeService.getValidFreeze(
                userId,
                targetId,
                type
        );
    }
}