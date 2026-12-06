package com.makemytrip.makemytrip.models;

import java.util.ArrayList;
import java.util.List;

public class HotelRoomType {
    private String typeId;
    private String typeName;
    private String description;
    private double priceDifference = 0.0;
    private String capacity = "2 Adults";
    private String imageUrl;
    private int availableCount = 10;
    private List<String> amenities = new ArrayList<>();

    public HotelRoomType() {}

    public HotelRoomType(String typeId, String typeName, String description, double priceDifference, String capacity, String imageUrl, int availableCount, List<String> amenities) {
        this.typeId = typeId;
        this.typeName = typeName;
        this.description = description;
        this.priceDifference = priceDifference;
        this.capacity = capacity;
        this.imageUrl = imageUrl;
        this.availableCount = availableCount;
        this.amenities = amenities;
    }

    public String getTypeId() {
        return typeId;
    }

    public void setTypeId(String typeId) {
        this.typeId = typeId;
    }

    public String getTypeName() {
        return typeName;
    }

    public void setTypeName(String typeName) {
        this.typeName = typeName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public double getPriceDifference() {
        return priceDifference;
    }

    public void setPriceDifference(double priceDifference) {
        this.priceDifference = priceDifference;
    }

    public String getCapacity() {
        return capacity;
    }

    public void setCapacity(String capacity) {
        this.capacity = capacity;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public int getAvailableCount() {
        return availableCount;
    }

    public void setAvailableCount(int availableCount) {
        this.availableCount = availableCount;
    }

    public List<String> getAmenities() {
        return amenities;
    }

    public void setAmenities(List<String> amenities) {
        this.amenities = amenities;
    }
}
