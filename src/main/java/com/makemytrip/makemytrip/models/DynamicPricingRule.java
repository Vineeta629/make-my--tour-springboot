
package com.makemytrip.makemytrip.models;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "dynamic_pricing_rules")
public class DynamicPricingRule {

    @Id
    private String id;

    // FLIGHT or HOTEL
    private String type;

    // Specific Flight/Hotel ID, or ALL
    private String targetId;

    // Price increase percentages
    private double demandIncreasePercent;
    private double seasonalIncreasePercent;

    // Rule status
    private boolean active;

    // Reason shown to customers
    private String reason;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getTargetId() {
        return targetId;
    }

    public void setTargetId(String targetId) {
        this.targetId = targetId;
    }

    public double getDemandIncreasePercent() {
        return demandIncreasePercent;
    }

    public void setDemandIncreasePercent(double demandIncreasePercent) {
        this.demandIncreasePercent = demandIncreasePercent;
    }

    public double getSeasonalIncreasePercent() {
        return seasonalIncreasePercent;
    }

    public void setSeasonalIncreasePercent(double seasonalIncreasePercent) {
        this.seasonalIncreasePercent = seasonalIncreasePercent;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}
