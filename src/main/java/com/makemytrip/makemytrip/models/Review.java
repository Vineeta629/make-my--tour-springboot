package com.makemytrip.makemytrip.models;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

@Document(collection = "reviews")
public class Review {
    @Id
    private String id;
    private String targetType; // "FLIGHT" or "HOTEL"
    private String targetId; // flightId or hotelId
    private String userId;
    private String userName;
    private String userEmail;
    private int rating; // 1 to 5
    private String title;
    private String comment;
    private List<String> photoUrls = new ArrayList<>();
    private int helpfulCount = 0;
    private List<String> helpfulUserIds = new ArrayList<>();
    private boolean isFlagged = false;
    private String flagReason;
    private String flaggedByUserId;
    private String createdAt;
    private List<ReviewReply> replies = new ArrayList<>();

    public Review() {}

    public static class ReviewReply {
        private String id;
        private String userId;
        private String userName;
        private String comment;
        private String createdAt;
        private boolean isAdmin = false;

        public ReviewReply() {}

        public ReviewReply(String id, String userId, String userName, String comment, String createdAt, boolean isAdmin) {
            this.id = id;
            this.userId = userId;
            this.userName = userName;
            this.comment = comment;
            this.createdAt = createdAt;
            this.isAdmin = isAdmin;
        }

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getUserId() {
            return userId;
        }

        public void setUserId(String userId) {
            this.userId = userId;
        }

        public String getUserName() {
            return userName;
        }

        public void setUserName(String userName) {
            this.userName = userName;
        }

        public String getComment() {
            return comment;
        }

        public void setComment(String comment) {
            this.comment = comment;
        }

        public String getCreatedAt() {
            return createdAt;
        }

        public void setCreatedAt(String createdAt) {
            this.createdAt = createdAt;
        }

        @JsonProperty("isAdmin")
        public boolean isAdmin() {
            return isAdmin;
        }

        @JsonProperty("isAdmin")
        public void setAdmin(boolean admin) {
            isAdmin = admin;
        }
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getTargetType() {
        return targetType;
    }

    public void setTargetType(String targetType) {
        this.targetType = targetType;
    }

    public String getTargetId() {
        return targetId;
    }

    public void setTargetId(String targetId) {
        this.targetId = targetId;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public int getRating() {
        return rating;
    }

    public void setRating(int rating) {
        this.rating = rating;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }

    public List<String> getPhotoUrls() {
        return photoUrls != null ? photoUrls : new ArrayList<>();
    }

    public void setPhotoUrls(List<String> photoUrls) {
        this.photoUrls = photoUrls;
    }

    public int getHelpfulCount() {
        return helpfulCount;
    }

    public void setHelpfulCount(int helpfulCount) {
        this.helpfulCount = helpfulCount;
    }

    public List<String> getHelpfulUserIds() {
        return helpfulUserIds != null ? helpfulUserIds : new ArrayList<>();
    }

    public void setHelpfulUserIds(List<String> helpfulUserIds) {
        this.helpfulUserIds = helpfulUserIds;
    }

    @JsonProperty("isFlagged")
    public boolean isFlagged() {
        return isFlagged;
    }

    @JsonProperty("isFlagged")
    public void setFlagged(boolean flagged) {
        isFlagged = flagged;
    }

    public String getFlagReason() {
        return flagReason;
    }

    public void setFlagReason(String flagReason) {
        this.flagReason = flagReason;
    }

    public String getFlaggedByUserId() {
        return flaggedByUserId;
    }

    public void setFlaggedByUserId(String flaggedByUserId) {
        this.flaggedByUserId = flaggedByUserId;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }

    public List<ReviewReply> getReplies() {
        return replies != null ? replies : new ArrayList<>();
    }

    public void setReplies(List<ReviewReply> replies) {
        this.replies = replies;
    }
}
