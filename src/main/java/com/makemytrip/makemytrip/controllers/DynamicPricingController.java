package com.makemytrip.makemytrip.controllers;
import com.makemytrip.makemytrip.models.DynamicPricingHistory;
import com.makemytrip.makemytrip.repositories.DynamicPricingHistoryRepository;

import com.makemytrip.makemytrip.models.DynamicPricingRule;
import com.makemytrip.makemytrip.repositories.DynamicPricingRuleRepository;
import com.makemytrip.makemytrip.services.DynamicPricingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/pricing")
@CrossOrigin(origins = "*")
public class DynamicPricingController {

    @Autowired
    private DynamicPricingRuleRepository ruleRepository;

    @Autowired
    private DynamicPricingService pricingService;

    @Autowired
    private DynamicPricingHistoryRepository historyRepository;

    @GetMapping("/rules")
    public List<DynamicPricingRule> getRules() {
        return ruleRepository.findAll();
    }

    @PostMapping("/rules")
    public DynamicPricingRule addRule(@RequestBody DynamicPricingRule rule) {
        return ruleRepository.save(rule);
    }


    @PutMapping("/rules/{id}/status")
    public DynamicPricingRule updateRuleStatus(
            @PathVariable String id,
            @RequestParam boolean active
    ) {
        DynamicPricingRule rule = ruleRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Pricing rule not found"));

        rule.setActive(active);

        return ruleRepository.save(rule);
    }
    @PutMapping(
            value = "/rules/{id}",
            consumes = "application/json"
    )
    public DynamicPricingRule updateRule(
            @PathVariable String id,
            @RequestBody DynamicPricingRule updatedRule
    ) {
        updatedRule.setId(id);
        return ruleRepository.save(updatedRule);
    }

    @GetMapping("/price")
    public double getDynamicPrice(
            @RequestParam String type,
            @RequestParam String targetId,
            @RequestParam double basePrice
    ) {
        return pricingService.calculateDynamicPrice(
                type, targetId, basePrice
        );
    }
    @GetMapping("/history")
    public List<DynamicPricingHistory> getPriceHistory(
            @RequestParam String type,
            @RequestParam String targetId
    ) {
        return historyRepository
                .findByTypeAndTargetIdOrderByUpdatedAtAsc(type, targetId);
    }
}
