package com.makemytrip.makemytrip.services;

import com.makemytrip.makemytrip.models.DynamicPricingHistory;
import com.makemytrip.makemytrip.models.DynamicPricingRule;
import com.makemytrip.makemytrip.repositories.DynamicPricingHistoryRepository;
import com.makemytrip.makemytrip.repositories.DynamicPricingRuleRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DynamicPricingService {

    @Autowired
    private DynamicPricingRuleRepository ruleRepository;

    @Autowired
    private DynamicPricingHistoryRepository historyRepository;

    public double calculateDynamicPrice(
            String type,
            String targetId,
            double basePrice
    ) {
        List<DynamicPricingRule> rules =
                ruleRepository.findByActiveTrue();

        double demandIncrease = 0;
        double seasonalIncrease = 0;
        String reason = "Base price";

        for (DynamicPricingRule rule : rules) {

            boolean sameType =
                    rule.getType() != null &&
                            rule.getType().equalsIgnoreCase(type);

            boolean appliesToTarget =
                    "ALL".equalsIgnoreCase(rule.getTargetId()) ||
                            targetId.equals(rule.getTargetId());

            if (sameType && appliesToTarget) {

                demandIncrease += rule.getDemandIncreasePercent();
                seasonalIncrease += rule.getSeasonalIncreasePercent();

                if (rule.getReason() != null &&
                        !rule.getReason().isBlank()) {
                    reason = rule.getReason();
                }
            }
        }

        double totalIncrease = demandIncrease + seasonalIncrease;

        double dynamicPrice =
                basePrice * (1 + totalIncrease / 100.0);

        dynamicPrice = Math.round(dynamicPrice * 100.0) / 100.0;

        // Save history only when the calculated price changes
        List<DynamicPricingHistory> history =
                historyRepository
                        .findByTypeAndTargetIdOrderByUpdatedAtAsc(
                                type, targetId
                        );

        double previousPrice = basePrice;

        if (!history.isEmpty()) {
            previousPrice =
                    history.get(history.size() - 1).getDynamicPrice();
        }

        if (Math.abs(previousPrice - dynamicPrice) > 0.01) {

            DynamicPricingHistory newHistory =
                    new DynamicPricingHistory();

            newHistory.setType(type);
            newHistory.setTargetId(targetId);
            newHistory.setBasePrice(basePrice);
            newHistory.setDynamicPrice(dynamicPrice);
            newHistory.setIncreasePercent(totalIncrease);
            newHistory.setReason(reason);
            newHistory.setUpdatedAt(LocalDateTime.now());

            historyRepository.save(newHistory);
        }

        return dynamicPrice;
    }
}