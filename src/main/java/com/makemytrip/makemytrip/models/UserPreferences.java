package com.makemytrip.makemytrip.models;

public class UserPreferences {
    private String seatPreference = "ANY"; // "WINDOW", "AISLE", "EXTRA_LEGROOM", "FRONT", "ANY"
    private String roomPreference = "STANDARD"; // "STANDARD", "DELUXE", "SUITE", "KING_BED", "HIGH_FLOOR"
    private String mealPreference = "ANY";

    public UserPreferences() {}

    public UserPreferences(String seatPreference, String roomPreference, String mealPreference) {
        this.seatPreference = seatPreference;
        this.roomPreference = roomPreference;
        this.mealPreference = mealPreference;
    }

    public String getSeatPreference() {
        return seatPreference;
    }

    public void setSeatPreference(String seatPreference) {
        this.seatPreference = seatPreference;
    }

    public String getRoomPreference() {
        return roomPreference;
    }

    public void setRoomPreference(String roomPreference) {
        this.roomPreference = roomPreference;
    }

    public String getMealPreference() {
        return mealPreference;
    }

    public void setMealPreference(String mealPreference) {
        this.mealPreference = mealPreference;
    }
}
