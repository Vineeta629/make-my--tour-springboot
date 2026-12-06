package com.makemytrip.makemytrip.models;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "cancellation_policies")
public class CancellationPolicy {
    @Id
    private String id;
    private String type; // "FLIGHT", "HOTEL", "ALL"
    private int maxHours; // Hours elapsed since booking (e.g., 1 for grace period, 24 for within 24 hours)
    private double refundPercentage; // e.g. 100.0, 50.0
    private double cancellationFee;
    private String description;
    private boolean active = true;

    public CancellationPolicy() {}

    public CancellationPolicy(String type, int maxHours, double refundPercentage, double cancellationFee, String description, boolean active) {
        this.type = type;
        this.maxHours = maxHours;
        this.refundPercentage = refundPercentage;
        this.cancellationFee = cancellationFee;
        this.description = description;
        this.active = active;
    }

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

    public int getMaxHours() {
        return maxHours;
    }

    public void setMaxHours(int maxHours) {
        this.maxHours = maxHours;
    }

    public double getRefundPercentage() {
        return refundPercentage;
    }

    public void setRefundPercentage(double refundPercentage) {
        this.refundPercentage = refundPercentage;
    }

    public double getCancellationFee() {
        return cancellationFee;
    }

    public void setCancellationFee(double cancellationFee) {
        this.cancellationFee = cancellationFee;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}
