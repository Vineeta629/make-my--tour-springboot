package com.makemytrip.makemytrip.services;

import com.makemytrip.makemytrip.models.*;
import com.makemytrip.makemytrip.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class RecommendationService {

    @Autowired
    private FlightRepository flightRepository;

    @Autowired
    private HotelRepository hotelRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private RecommendationFeedbackRepository feedbackRepository;

    public static class RecommendationDTO {
        private String id;
        private String type; // "FLIGHT" or "HOTEL"
        private String title;
        private String subtitle;
        private double price;
        private double averageRating;
        private int reviewCount;
        private double score;
        private String explanation;
        private String badge;
        private String userFeedback;
        private Object rawData;

        public RecommendationDTO() {}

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

        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public String getSubtitle() {
            return subtitle;
        }

        public void setSubtitle(String subtitle) {
            this.subtitle = subtitle;
        }

        public double getPrice() {
            return price;
        }

        public void setPrice(double price) {
            this.price = price;
        }

        public double getAverageRating() {
            return averageRating;
        }

        public void setAverageRating(double averageRating) {
            this.averageRating = averageRating;
        }

        public int getReviewCount() {
            return reviewCount;
        }

        public void setReviewCount(int reviewCount) {
            this.reviewCount = reviewCount;
        }

        public double getScore() {
            return score;
        }

        public void setScore(double score) {
            this.score = score;
        }

        public String getExplanation() {
            return explanation;
        }

        public void setExplanation(String explanation) {
            this.explanation = explanation;
        }

        public String getBadge() {
            return badge;
        }

        public void setBadge(String badge) {
            this.badge = badge;
        }

        public String getUserFeedback() {
            return userFeedback;
        }

        public void setUserFeedback(String userFeedback) {
            this.userFeedback = userFeedback;
        }

        public Object getRawData() {
            return rawData;
        }

        public void setRawData(Object rawData) {
            this.rawData = rawData;
        }
    }

    private Set<String> extractBookingIds(Users user, String bookingType) {
        Set<String> ids = new HashSet<>();
        if (user != null && user.getBookings() != null) {
            for (Users.Booking b : user.getBookings()) {
                if (bookingType.equalsIgnoreCase(b.getType()) && b.getBookingId() != null) {
                    ids.add(b.getBookingId());
                }
            }
        }
        return ids;
    }

    /**
     * User-based collaborative filtering: computes co-occurrence similarity across users
     * who share bookings with the active user. Returns empty map if insufficient data exists.
     */
    private Map<String, Double> computeCollaborativeScores(Users activeUser, String bookingType) {
        Map<String, Double> collabScores = new HashMap<>();
        if (activeUser == null) return collabScores;

        Set<String> myItems = extractBookingIds(activeUser, bookingType);
        if (myItems.isEmpty()) return collabScores;

        List<Users> allUsers = userRepository.findAll();
        for (Users peer : allUsers) {
            if (peer.getId() == null || peer.getId().equals(activeUser.getId())) continue;
            Set<String> peerItems = extractBookingIds(peer, bookingType);
            if (peerItems.isEmpty()) continue;

            // Count shared bookings between active user and peer (Jaccard-style similarity)
            Set<String> intersection = new HashSet<>(myItems);
            intersection.retainAll(peerItems);
            if (intersection.isEmpty()) continue;

            Set<String> union = new HashSet<>(myItems);
            union.addAll(peerItems);
            double similarity = (double) intersection.size() / union.size();

            for (String candidateId : peerItems) {
                if (!myItems.contains(candidateId)) {
                    collabScores.merge(candidateId, similarity * 40.0, Double::sum);
                }
            }
        }
        return collabScores;
    }

    public List<RecommendationDTO> getFlightRecommendations(String userId) {
        List<Flight> allFlights = flightRepository.findAll();
        Users user = null;
        if (userId != null && !userId.trim().isEmpty()) {
            user = userRepository.findById(userId).orElse(null);
        }

        Set<String> irrelevantIds = new HashSet<>();
        Set<String> helpfulIds = new HashSet<>();
        if (userId != null) {
            List<RecommendationFeedback> feedbacks = feedbackRepository.findByUserId(userId);
            for (RecommendationFeedback f : feedbacks) {
                if ("IRRELEVANT".equalsIgnoreCase(f.getFeedback())) {
                    irrelevantIds.add(f.getTargetId());
                } else if ("HELPFUL".equalsIgnoreCase(f.getFeedback())) {
                    helpfulIds.add(f.getTargetId());
                }
            }
        }

        // Collaborative filtering signals when sufficient interaction data exists
        Map<String, Double> collaborativeScores = computeCollaborativeScores(user, "Flight");

        // Extract user's past destinations from bookings
        Set<String> userPastCities = new HashSet<>();
        if (user != null && user.getBookings() != null) {
            for (Users.Booking b : user.getBookings()) {
                if ("Flight".equalsIgnoreCase(b.getType())) {
                    Optional<Flight> fOpt = flightRepository.findById(b.getBookingId());
                    if (fOpt.isPresent()) {
                        userPastCities.add(fOpt.get().getTo().toLowerCase());
                        userPastCities.add(fOpt.get().getFrom().toLowerCase());
                    }
                } else if ("Hotel".equalsIgnoreCase(b.getType())) {
                    Optional<Hotel> hOpt = hotelRepository.findById(b.getBookingId());
                    if (hOpt.isPresent()) {
                        userPastCities.add(hOpt.get().getLocation().toLowerCase());
                    }
                }
            }
        }

        String seatPref = user != null && user.getPreferences() != null
                ? user.getPreferences().getSeatPreference() : "ANY";

        List<RecommendationDTO> results = new ArrayList<>();

        for (Flight flight : allFlights) {
            if (irrelevantIds.contains(flight.getId())) {
                continue; // User explicitly marked as irrelevant
            }

            double score = 50.0;
            String explanation = "Popular flight route with reliable on-time schedule";
            String badge = "Trending Route";

            boolean cityMatch = userPastCities.stream().anyMatch(city ->
                    flight.getTo().toLowerCase().contains(city) || flight.getFrom().toLowerCase().contains(city));
            double collabBoost = collaborativeScores.getOrDefault(flight.getId(), 0.0);

            if (helpfulIds.contains(flight.getId())) {
                score += 50.0;
                explanation = "Recommended based on your previous helpful feedback";
                badge = "You Liked This";
            } else if (collabBoost > 0) {
                score += Math.min(55.0, 25.0 + collabBoost);
                explanation = "Travelers with similar flight bookings also booked this route";
                badge = "Similar Travelers";
            } else if (cityMatch) {
                score += 45.0;
                explanation = "Recommended based on your travel history to " + flight.getTo();
                badge = "Frequent Route";
            } else if (seatPref != null && !seatPref.equalsIgnoreCase("ANY")) {
                score += 20.0;
                explanation = "Features available " + seatPref.toLowerCase().replace('_', ' ') + " seats matching your profile";
                badge = "Preference Match";
            } else if (flight.getPrice() < 6000) {
                score += 15.0;
                explanation = "Great value fare for this domestic corridor";
                badge = "Best Value";
            }

            // Reviews boost
            List<Review> reviews = reviewRepository.findByTargetTypeAndTargetId("FLIGHT", flight.getId());
            double avgRating = reviews.stream().mapToInt(Review::getRating).average().orElse(0.0);
            score += (avgRating > 0 ? avgRating : 4.0) * 4.0;

            RecommendationDTO dto = new RecommendationDTO();
            dto.setId(flight.getId());
            dto.setType("FLIGHT");
            dto.setTitle(flight.getFlightName() + " (" + flight.getFrom() + " → " + flight.getTo() + ")");
            dto.setSubtitle(flight.getFrom() + " to " + flight.getTo() + " • Departs: " + flight.getDepartureTime());
            dto.setPrice(flight.getPrice());
            dto.setAverageRating(Math.round(avgRating * 10.0) / 10.0);
            dto.setReviewCount(reviews.size());
            dto.setScore(score);
            dto.setExplanation(explanation);
            dto.setBadge(badge);
            dto.setUserFeedback(helpfulIds.contains(flight.getId()) ? "HELPFUL" : null);
            dto.setRawData(flight);

            results.add(dto);
        }

        results.sort((a, b) -> Double.compare(b.getScore(), a.getScore()));
        return results.stream().limit(6).toList();
    }

    public List<RecommendationDTO> getHotelRecommendations(String userId) {
        List<Hotel> allHotels = hotelRepository.findAll();
        Users user = null;
        if (userId != null && !userId.trim().isEmpty()) {
            user = userRepository.findById(userId).orElse(null);
        }

        Set<String> irrelevantIds = new HashSet<>();
        Set<String> helpfulIds = new HashSet<>();
        if (userId != null) {
            List<RecommendationFeedback> feedbacks = feedbackRepository.findByUserId(userId);
            for (RecommendationFeedback f : feedbacks) {
                if ("IRRELEVANT".equalsIgnoreCase(f.getFeedback())) {
                    irrelevantIds.add(f.getTargetId());
                } else if ("HELPFUL".equalsIgnoreCase(f.getFeedback())) {
                    helpfulIds.add(f.getTargetId());
                }
            }
        }

        Map<String, Double> collaborativeScores = computeCollaborativeScores(user, "Hotel");

        Set<String> userPastLocations = new HashSet<>();
        if (user != null && user.getBookings() != null) {
            for (Users.Booking b : user.getBookings()) {
                if ("Hotel".equalsIgnoreCase(b.getType())) {
                    Optional<Hotel> hOpt = hotelRepository.findById(b.getBookingId());
                    if (hOpt.isPresent()) {
                        userPastLocations.add(hOpt.get().getLocation().toLowerCase());
                    }
                } else if ("Flight".equalsIgnoreCase(b.getType())) {
                    Optional<Flight> fOpt = flightRepository.findById(b.getBookingId());
                    if (fOpt.isPresent()) {
                        userPastLocations.add(fOpt.get().getTo().toLowerCase());
                    }
                }
            }
        }

        String roomPref = user != null && user.getPreferences() != null
                ? user.getPreferences().getRoomPreference() : "STANDARD";

        List<RecommendationDTO> results = new ArrayList<>();

        for (Hotel hotel : allHotels) {
            if (irrelevantIds.contains(hotel.getId())) {
                continue;
            }

            double score = 50.0;
            String explanation = "Well-reviewed stay with essential guest amenities";
            String badge = "Guest Favorite";

            boolean locMatch = userPastLocations.stream().anyMatch(loc ->
                    hotel.getLocation().toLowerCase().contains(loc) || loc.contains(hotel.getLocation().toLowerCase()));
            double collabBoost = collaborativeScores.getOrDefault(hotel.getId(), 0.0);

            if (helpfulIds.contains(hotel.getId())) {
                score += 50.0;
                explanation = "Recommended based on your positive rating and feedback";
                badge = "You Liked This";
            } else if (collabBoost > 0) {
                score += Math.min(55.0, 25.0 + collabBoost);
                explanation = "Travelers with similar stay history also booked this hotel";
                badge = "Similar Travelers";
            } else if (locMatch) {
                score += 45.0;
                explanation = "Based on your recent travel interest in " + hotel.getLocation();
                badge = "Matches Your Trip";
            } else if (roomPref != null && !roomPref.equalsIgnoreCase("STANDARD")) {
                score += 25.0;
                explanation = "Offers your preferred " + roomPref.toLowerCase().replace('_', ' ') + " category";
                badge = "Preference Match";
            } else if (hotel.getAmenities() != null && hotel.getAmenities().toLowerCase().contains("pool")) {
                score += 15.0;
                explanation = "Top leisure choice with swimming pool and resort facilities";
                badge = "Resort Pick";
            }

            // Reviews boost
            List<Review> reviews = reviewRepository.findByTargetTypeAndTargetId("HOTEL", hotel.getId());
            double avgRating = reviews.stream().mapToInt(Review::getRating).average().orElse(0.0);
            score += (avgRating > 0 ? avgRating : 4.0) * 4.0;

            RecommendationDTO dto = new RecommendationDTO();
            dto.setId(hotel.getId());
            dto.setType("HOTEL");
            dto.setTitle(hotel.getHotelName());
            dto.setSubtitle(hotel.getLocation() + " • " + hotel.getAmenities());
            dto.setPrice(hotel.getPricePerNight());
            dto.setAverageRating(Math.round(avgRating * 10.0) / 10.0);
            dto.setReviewCount(reviews.size());
            dto.setScore(score);
            dto.setExplanation(explanation);
            dto.setBadge(badge);
            dto.setUserFeedback(helpfulIds.contains(hotel.getId()) ? "HELPFUL" : null);
            dto.setRawData(hotel);

            results.add(dto);
        }

        results.sort((a, b) -> Double.compare(b.getScore(), a.getScore()));
        return results.stream().limit(6).toList();
    }

    public List<RecommendationDTO> getDestinationRecommendations(String userId) {
        List<Flight> allFlights = flightRepository.findAll();
        List<Hotel> allHotels = hotelRepository.findAll();

        Users user = null;
        if (userId != null && !userId.trim().isEmpty()) {
            user = userRepository.findById(userId).orElse(null);
        }

        Set<String> irrelevantIds = new HashSet<>();
        Set<String> helpfulIds = new HashSet<>();
        if (userId != null) {
            List<RecommendationFeedback> feedbacks = feedbackRepository.findByUserId(userId);
            for (RecommendationFeedback f : feedbacks) {
                if ("IRRELEVANT".equalsIgnoreCase(f.getFeedback())) {
                    irrelevantIds.add(f.getTargetId());
                } else if ("HELPFUL".equalsIgnoreCase(f.getFeedback())) {
                    helpfulIds.add(f.getTargetId());
                }
            }
        }

        Set<String> visitedCities = new HashSet<>();
        if (user != null && user.getBookings() != null) {
            for (Users.Booking b : user.getBookings()) {
                if ("Flight".equalsIgnoreCase(b.getType())) {
                    flightRepository.findById(b.getBookingId()).ifPresent(f -> visitedCities.add(f.getTo().trim()));
                } else if ("Hotel".equalsIgnoreCase(b.getType())) {
                    hotelRepository.findById(b.getBookingId()).ifPresent(h -> visitedCities.add(h.getLocation().trim()));
                }
            }
        }

        // Aggregate cities across flights and hotels
        Map<String, Integer> flightCounts = new HashMap<>();
        Map<String, Double> minCityPrice = new HashMap<>();
        for (Flight f : allFlights) {
            if (f.getTo() == null || f.getTo().isBlank()) continue;
            String city = f.getTo().trim();
            flightCounts.merge(city, 1, Integer::sum);
            minCityPrice.merge(city, f.getPrice(), Math::min);
        }

        Map<String, Integer> hotelCounts = new HashMap<>();
        for (Hotel h : allHotels) {
            if (h.getLocation() == null || h.getLocation().isBlank()) continue;
            String city = h.getLocation().trim();
            hotelCounts.merge(city, 1, Integer::sum);
            minCityPrice.merge(city, h.getPricePerNight(), Math::min);
        }

        Set<String> allCities = new LinkedHashSet<>();
        allCities.addAll(flightCounts.keySet());
        allCities.addAll(hotelCounts.keySet());

        List<RecommendationDTO> results = new ArrayList<>();
        for (String city : allCities) {
            String destId = "DEST-" + city.toUpperCase().replaceAll("\\s+", "_");
            if (irrelevantIds.contains(destId)) continue;

            int fCount = flightCounts.getOrDefault(city, 0);
            int hCount = hotelCounts.getOrDefault(city, 0);
            double minPrice = minCityPrice.getOrDefault(city, 0.0);

            double score = 40.0 + (fCount * 8.0) + (hCount * 10.0);
            String explanation = String.format("%d flight route(s) and %d hotel stay(s) available", fCount, hCount);
            String badge = "Popular Destination";

            boolean userVisited = visitedCities.stream().anyMatch(v -> v.equalsIgnoreCase(city));
            if (helpfulIds.contains(destId)) {
                score += 50.0;
                explanation = "You marked " + city + " as a helpful destination suggestion";
                badge = "You Liked This";
            } else if (userVisited) {
                score += 35.0;
                explanation = "Matches your past bookings and saved interest in " + city;
                badge = "Your Travel Hub";
            } else if (!visitedCities.isEmpty() && fCount > 0 && hCount > 0) {
                score += 25.0;
                explanation = "Complete flight & hotel coverage ideal for your next getaway";
                badge = "Next Getaway";
            }

            RecommendationDTO dto = new RecommendationDTO();
            dto.setId(destId);
            dto.setType("DESTINATION");
            dto.setTitle(city);
            dto.setSubtitle(fCount + " flights • " + hCount + " hotels available");
            dto.setPrice(minPrice);
            dto.setAverageRating(0.0);
            dto.setReviewCount(fCount + hCount);
            dto.setScore(score);
            dto.setExplanation(explanation);
            dto.setBadge(badge);
            dto.setUserFeedback(helpfulIds.contains(destId) ? "HELPFUL" : null);
            dto.setRawData(Map.of("city", city, "flightCount", fCount, "hotelCount", hCount));

            results.add(dto);
        }

        results.sort((a, b) -> Double.compare(b.getScore(), a.getScore()));
        return results.stream().limit(6).toList();
    }

    public RecommendationFeedback recordFeedback(String userId, String targetType, String targetId, String feedback, String reason) {
        if (userId == null || targetId == null) {
            throw new RuntimeException("User ID and Target ID required");
        }

        // Remove existing feedback for this user/target if any
        Optional<RecommendationFeedback> existing = feedbackRepository.findByUserIdAndTargetId(userId, targetId);
        existing.ifPresent(f -> feedbackRepository.delete(f));

        RecommendationFeedback record = new RecommendationFeedback(
                userId,
                targetType != null ? targetType.toUpperCase() : "GENERAL",
                targetId,
                feedback.toUpperCase(),
                reason,
                LocalDateTime.now().toString()
        );

        return feedbackRepository.save(record);
    }

    public List<RecommendationFeedback> getUserFeedback(String userId) {
        return feedbackRepository.findByUserId(userId);
    }
}
