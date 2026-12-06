package com.makemytrip.makemytrip.models;

import com.fasterxml.jackson.annotation.JsonProperty;

public class FlightSeat {
    private String seatNumber; // e.g., "1A", "1B", "1C", "1D", "1E", "1F"
    private String type = "STANDARD"; // "STANDARD", "PREMIUM", "EXTRA_LEGROOM"
    private double additionalPrice = 0.0;
    private boolean isBooked = false;
    private String bookedByUserId;

    public FlightSeat() {}

    public FlightSeat(String seatNumber, String type, double additionalPrice, boolean isBooked) {
        this.seatNumber = seatNumber;
        this.type = type;
        this.additionalPrice = additionalPrice;
        this.isBooked = isBooked;
    }

    public String getSeatNumber() {
        return seatNumber;
    }

    public void setSeatNumber(String seatNumber) {
        this.seatNumber = seatNumber;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public double getAdditionalPrice() {
        return additionalPrice;
    }

    public void setAdditionalPrice(double additionalPrice) {
        this.additionalPrice = additionalPrice;
    }

    @JsonProperty("isBooked")
    public boolean isBooked() {
        return isBooked;
    }

    @JsonProperty("isBooked")
    public void setBooked(boolean booked) {
        isBooked = booked;
    }

    public String getBookedByUserId() {
        return bookedByUserId;
    }

    public void setBookedByUserId(String bookedByUserId) {
        this.bookedByUserId = bookedByUserId;
    }
}
