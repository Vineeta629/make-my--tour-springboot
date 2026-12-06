package com.makemytrip.makemytrip.models;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;
import java.util.ArrayList;
@Document(collection = "users")
public class Users {
    @Id
    private String _id;
    private String firstName;
    private String lastName;
    private String email;
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;
    private String role;
    private String phoneNumber;
    private UserPreferences preferences = new UserPreferences();

    private List<Booking> bookings = new ArrayList<>();;

    public UserPreferences getPreferences() {
        return preferences != null ? preferences : new UserPreferences();
    }

    public void setPreferences(UserPreferences preferences) {
        this.preferences = preferences;
    }


    public String getFirstName() {return firstName;}
    public String getId() {
        return _id;
    }
    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }
    public String getLastName() {
        return lastName;
    }
    public void setLastName(String lastName) {
        this.lastName = lastName;
    }
    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }
    public String getPhoneNumber() {
        return phoneNumber;
    }
    public String getPassword() {return password;}
    public String getEmail() {return email;}
    public String getRole() {return role;}
    public void setPassword(String password) {this.password = password;}
    public void setRole(String role) {this.role = role;}
    public List<Booking> getBookings(){return bookings;}
    public void setBookings(List<Booking> bookings){this.bookings=bookings;}


    public static class Booking{
        private String id;
        private String type;
        private String bookingId;
        private String date;
        private int quantity;
        private double totalPrice;
        private String status = "CONFIRMED";
        private String createdAt;
        private double refundAmount;
        private double cancellationFee;
        private String cancellationReason;
        private String cancelledAt;
        private java.util.List<String> selectedSeats = new java.util.ArrayList<>();
        private String selectedRoomType;

        // Getters and Setters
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

        public String getBookingId() {
            return bookingId;
        }

        public void setBookingId(String bookingId) {
            this.bookingId = bookingId;
        }

        public String getDate() {
            return date;
        }

        public void setDate(String date) {
            this.date = date;
        }

        public int getQuantity() {
            return quantity;
        }

        public void setQuantity(int quantity) {
            this.quantity = quantity;
        }

        public double getTotalPrice() {
            return totalPrice;
        }

        public void setTotalPrice(double totalPrice) {
            this.totalPrice = totalPrice;
        }

        public String getStatus() {
            return status != null ? status : "CONFIRMED";
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public String getCreatedAt() {
            return createdAt;
        }

        public void setCreatedAt(String createdAt) {
            this.createdAt = createdAt;
        }

        public double getRefundAmount() {
            return refundAmount;
        }

        public void setRefundAmount(double refundAmount) {
            this.refundAmount = refundAmount;
        }

        public double getCancellationFee() {
            return cancellationFee;
        }

        public void setCancellationFee(double cancellationFee) {
            this.cancellationFee = cancellationFee;
        }

        public String getCancellationReason() {
            return cancellationReason;
        }

        public void setCancellationReason(String cancellationReason) {
            this.cancellationReason = cancellationReason;
        }

        public String getCancelledAt() {
            return cancelledAt;
        }

        public void setCancelledAt(String cancelledAt) {
            this.cancelledAt = cancelledAt;
        }

        public java.util.List<String> getSelectedSeats() {
            return selectedSeats != null ? selectedSeats : new java.util.ArrayList<>();
        }

        public void setSelectedSeats(java.util.List<String> selectedSeats) {
            this.selectedSeats = selectedSeats;
        }

        public String getSelectedRoomType() {
            return selectedRoomType;
        }

        public void setSelectedRoomType(String selectedRoomType) {
            this.selectedRoomType = selectedRoomType;
        }
    }
}