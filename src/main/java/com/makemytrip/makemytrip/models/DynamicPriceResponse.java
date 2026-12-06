
package com.makemytrip.makemytrip.models;

public class DynamicPriceResponse {

    private Object item;
    private double basePrice;
    private double dynamicPrice;
    private double increasePercent;
    private String pricingReason;

    public DynamicPriceResponse(
            Object item,
            double basePrice,
            double dynamicPrice,
            double increasePercent,
            String pricingReason
    ) {
        this.item = item;
        this.basePrice = basePrice;
        this.dynamicPrice = dynamicPrice;
        this.increasePercent = increasePercent;
        this.pricingReason = pricingReason;
    }

    public Object getItem() {
        return item;
    }

    public void setItem(Object item) {
        this.item = item;
    }

    public double getBasePrice() {
        return basePrice;
    }

    public void setBasePrice(double basePrice) {
        this.basePrice = basePrice;
    }

    public double getDynamicPrice() {
        return dynamicPrice;
    }

    public void setDynamicPrice(double dynamicPrice) {
        this.dynamicPrice = dynamicPrice;
    }

    public double getIncreasePercent() {
        return increasePercent;
    }

    public void setIncreasePercent(double increasePercent) {
        this.increasePercent = increasePercent;
    }

    public String getPricingReason() {
        return pricingReason;
    }

    public void setPricingReason(String pricingReason) {
        this.pricingReason = pricingReason;
    }
}
