package com.makemytrip.makemytrip.services;

import com.makemytrip.makemytrip.models.*;
import com.makemytrip.makemytrip.repositories.*;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.*;

@Service
public class RefundService {

    @Autowired
    private RefundRepository refundRepository;

    @Autowired
    private CancellationPolicyRepository policyRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FlightRepository flightRepository;

    @Autowired
    private HotelRepository hotelRepository;

    @PostConstruct
    public void initDefaultPolicies() {
        List<CancellationPolicy> existing = policyRepository.findAll();
        boolean has24hPolicy = false;
        boolean hasAfter24hPolicy = false;

        for (CancellationPolicy p : existing) {
            if (p.getMaxHours() < 24) {
                // Remove 1-hour grace period and any conflicting sub-24h refund rules
                policyRepository.delete(p);
            } else if (p.getMaxHours() == 24) {
                if (!has24hPolicy) {
                    p.setType("ALL");
                    p.setRefundPercentage(50.0);
                    p.setCancellationFee(0.0);
                    p.setDescription("50% refund when cancellation happens within 24 hours of reservation");
                    p.setActive(true);
                    policyRepository.save(p);
                    has24hPolicy = true;
                } else {
                    policyRepository.delete(p);
                }
            } else if ("ALL".equalsIgnoreCase(p.getType()) && p.getMaxHours() > 24 && !hasAfter24hPolicy) {
                hasAfter24hPolicy = true;
            }
        }

        if (!has24hPolicy) {
            policyRepository.save(new CancellationPolicy("ALL", 24, 50.0, 0.0, "50% refund when cancellation happens within 24 hours of reservation", true));
        }
        if (!hasAfter24hPolicy) {
            policyRepository.save(new CancellationPolicy("ALL", 999999, 20.0, 0.0, "20% refund after 24 hours of reservation", true));
        }
    }

    private LocalDateTime parseReservationTimestamp(String createdAtStr, String dateStr) {
        if (createdAtStr != null && !createdAtStr.trim().isEmpty()) {
            String trimmed = createdAtStr.trim();
            try {
                return LocalDateTime.parse(trimmed);
            } catch (Exception ignored) {}
            try {
                return OffsetDateTime.parse(trimmed).atZoneSameInstant(ZoneId.systemDefault()).toLocalDateTime();
            } catch (Exception ignored) {}
            try {
                return Instant.parse(trimmed).atZone(ZoneId.systemDefault()).toLocalDateTime();
            } catch (Exception ignored) {}
        }

        if (dateStr != null && !dateStr.trim().isEmpty()) {
            String trimmedDate = dateStr.trim();
            try {
                return LocalDate.parse(trimmedDate).atStartOfDay();
            } catch (Exception ignored) {}
            try {
                return LocalDateTime.parse(trimmedDate);
            } catch (Exception ignored) {}
        }

        return null;
    }

    public Map<String, Object> calculateRefund(String bookingType, String createdAtStr, String dateStr, double originalPrice) {
        return calculateRefundAt(bookingType, createdAtStr, dateStr, originalPrice, LocalDateTime.now());
    }

    public Map<String, Object> calculateRefundAt(
            String bookingType,
            String createdAtStr,
            String dateStr,
            double originalPrice,
            LocalDateTime cancellationTime
    ) {
        LocalDateTime now = cancellationTime != null ? cancellationTime : LocalDateTime.now();
        LocalDateTime reservationTime = parseReservationTimestamp(createdAtStr, dateStr);

        // If no valid reservation timestamp exists (or timestamp is in the future), fall back to >1 hour within 24h tier rather than 100% grace period
        long minutesElapsed = 120L;
        if (reservationTime != null) {
            long rawMinutes = Duration.between(reservationTime, now).toMinutes();
            minutesElapsed = rawMinutes >= 0L ? rawMinutes : 120L;
        }
        long hoursElapsed = minutesElapsed / 60L;

        List<CancellationPolicy> policies = policyRepository.findByActiveTrue();
        policies.sort(Comparator.comparingInt(CancellationPolicy::getMaxHours));

        CancellationPolicy matchedPolicy = null;
        for (CancellationPolicy p : policies) {
            if ((p.getType().equalsIgnoreCase("ALL") || p.getType().equalsIgnoreCase(bookingType))
                    && p.getMaxHours() >= 24) {
                long maxMinutes = (long) p.getMaxHours() * 60L;
                if (minutesElapsed <= maxMinutes) {
                    matchedPolicy = p;
                    break;
                }
            }
        }

        double refundPercentage;
        double fixedPolicyFee;
        String policyApplied;

        if (minutesElapsed <= 24L * 60L) {
            refundPercentage = 50.0;
            fixedPolicyFee = 0.0;
            policyApplied = (matchedPolicy != null && matchedPolicy.getMaxHours() == 24 && matchedPolicy.getDescription() != null)
                    ? matchedPolicy.getDescription()
                    : "50% refund when cancellation happens within 24 hours of reservation";
        } else if (matchedPolicy != null) {
            refundPercentage = matchedPolicy.getRefundPercentage();
            fixedPolicyFee = matchedPolicy.getCancellationFee();
            policyApplied = matchedPolicy.getDescription();
        } else {
            refundPercentage = 20.0;
            fixedPolicyFee = 0.0;
            policyApplied = "20% refund after 24 hours of reservation";
        }

        double safeOriginal = Math.max(0.0, originalPrice);
        double refundAmount = Math.round(Math.max(0.0, (safeOriginal * refundPercentage / 100.0) - fixedPolicyFee) * 100.0) / 100.0;
        double deduction = Math.round(Math.max(0.0, safeOriginal - refundAmount) * 100.0) / 100.0;
        double deductionPercentage = safeOriginal > 0
                ? Math.round((deduction / safeOriginal) * 10000.0) / 100.0
                : 0.0;

        Map<String, Object> preview = new HashMap<>();
        preview.put("originalAmount", Math.round(safeOriginal * 100.0) / 100.0);
        preview.put("refundAmount", refundAmount);
        preview.put("cancellationFee", deduction);
        preview.put("refundPercentage", refundPercentage);
        preview.put("deductionPercentage", deductionPercentage);
        preview.put("policyApplied", policyApplied);
        preview.put("hoursElapsed", hoursElapsed);
        preview.put("minutesElapsed", minutesElapsed);
        preview.put("status", "PENDING");
        preview.put("expectedTimeline", "5-7 business days");
        return preview;
    }

    public synchronized Refund cancelBooking(String userId, String bookingReference, String reason, String notes) {
        if (userId == null || bookingReference == null || bookingReference.trim().isEmpty()) {
            throw new RuntimeException("User ID and Booking Reference are required.");
        }

        Users user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        Users.Booking targetBooking = null;
        int targetIndex = -1;
        List<Users.Booking> bookings = user.getBookings();

        if (bookings != null) {
            // Exact match by booking UUID first
            for (int i = 0; i < bookings.size(); i++) {
                Users.Booking b = bookings.get(i);
                if (bookingReference.equals(b.getId())) {
                    targetBooking = b;
                    targetIndex = i;
                    break;
                }
            }
            // Fallback for legacy bookings without id: match non-cancelled bookingId first
            if (targetBooking == null) {
                for (int i = 0; i < bookings.size(); i++) {
                    Users.Booking b = bookings.get(i);
                    if (bookingReference.equals(b.getBookingId()) && !"CANCELLED".equalsIgnoreCase(b.getStatus())) {
                        targetBooking = b;
                        targetIndex = i;
                        break;
                    }
                }
            }
            if (targetBooking == null) {
                for (int i = 0; i < bookings.size(); i++) {
                    Users.Booking b = bookings.get(i);
                    if (bookingReference.equals(b.getBookingId())) {
                        targetBooking = b;
                        targetIndex = i;
                        break;
                    }
                }
            }
        }

        if (targetBooking == null) {
            throw new RuntimeException("Booking not found with reference: " + bookingReference);
        }

        if ("CANCELLED".equalsIgnoreCase(targetBooking.getStatus())) {
            throw new RuntimeException("This booking has already been cancelled.");
        }

        String effectiveRef = targetBooking.getId() != null ? targetBooking.getId() : targetBooking.getBookingId();
        if (refundRepository.existsByBookingReferenceAndStatusIn(effectiveRef, Arrays.asList("PENDING", "PROCESSED", "COMPLETED"))) {
            throw new RuntimeException("A refund request is already active or processed for this booking.");
        }

        LocalDateTime cancellationTime = LocalDateTime.now();
        Map<String, Object> calculation = calculateRefundAt(
                targetBooking.getType(),
                targetBooking.getCreatedAt(),
                targetBooking.getDate(),
                targetBooking.getTotalPrice(),
                cancellationTime
        );

        double refundAmount = (double) calculation.get("refundAmount");
        double cancellationFee = (double) calculation.get("cancellationFee");
        double refundPercentage = (double) calculation.get("refundPercentage");
        String policyApplied = (String) calculation.get("policyApplied");
        String expectedTimeline = (String) calculation.get("expectedTimeline");

        // Restore seat/room inventory
        if ("Flight".equalsIgnoreCase(targetBooking.getType())) {
            Optional<Flight> flightOpt = flightRepository.findById(targetBooking.getBookingId());
            if (flightOpt.isPresent()) {
                Flight flight = flightOpt.get();
                flight.setAvailableSeats(flight.getAvailableSeats() + targetBooking.getQuantity());
                // Release specific booked seats if any
                if (targetBooking.getSelectedSeats() != null && !targetBooking.getSelectedSeats().isEmpty() && flight.getSeats() != null) {
                    for (String bookedSeatNum : targetBooking.getSelectedSeats()) {
                        flight.getSeats().stream()
                                .filter(s -> s.getSeatNumber().equalsIgnoreCase(bookedSeatNum))
                                .findFirst()
                                .ifPresent(s -> {
                                    s.setBooked(false);
                                    s.setBookedByUserId(null);
                                });
                    }
                }
                flightRepository.save(flight);
            }
        } else if ("Hotel".equalsIgnoreCase(targetBooking.getType())) {
            Optional<Hotel> hotelOpt = hotelRepository.findById(targetBooking.getBookingId());
            if (hotelOpt.isPresent()) {
                Hotel hotel = hotelOpt.get();
                hotel.setAvailableRooms(hotel.getAvailableRooms() + targetBooking.getQuantity());
                // Restore room tier capacity if matched
                if (targetBooking.getSelectedRoomType() != null && hotel.getRoomTypes() != null) {
                    for (HotelRoomType rt : hotel.getRoomTypes()) {
                        if (rt.getTypeName().equalsIgnoreCase(targetBooking.getSelectedRoomType())) {
                            rt.setAvailableCount(rt.getAvailableCount() + targetBooking.getQuantity());
                            break;
                        }
                    }
                }
                hotelRepository.save(hotel);
            }
        }

        // Update user booking
        targetBooking.setStatus("CANCELLED");
        targetBooking.setRefundAmount(refundAmount);
        targetBooking.setCancellationFee(cancellationFee);
        targetBooking.setCancellationReason(reason);
        targetBooking.setCancelledAt(cancellationTime.toString());
        if (targetBooking.getId() == null) {
            targetBooking.setId(effectiveRef);
        }
        bookings.set(targetIndex, targetBooking);
        userRepository.save(user);

        // Create Refund record
        Refund refund = new Refund();
        refund.setRefundReference("REF-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        refund.setUserId(userId);
        refund.setUserEmail(user.getEmail());
        refund.setUserName(user.getFirstName() + (user.getLastName() != null ? " " + user.getLastName() : ""));
        refund.setBookingReference(effectiveRef);
        refund.setBookingId(targetBooking.getBookingId());
        refund.setBookingType(targetBooking.getType());
        refund.setBookingDate(targetBooking.getDate());
        refund.setCancellationDate(cancellationTime.toString());
        refund.setOriginalAmount(targetBooking.getTotalPrice());
        refund.setRefundAmount(refundAmount);
        refund.setCancellationFee(cancellationFee);
        refund.setRefundPercentage(refundPercentage);
        refund.setReason(reason != null ? reason : "Change of plans");
        refund.setStatus("PENDING");
        refund.setPolicyApplied(policyApplied);
        refund.setExpectedTimeline(expectedTimeline);
        refund.setNotes(notes);

        return refundRepository.save(refund);
    }

    public List<Refund> getUserRefunds(String userId) {
        return refundRepository.findByUserIdOrderByCancellationDateDesc(userId);
    }

    public List<Refund> getAllRefunds(String status) {
        if (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status)) {
            return refundRepository.findByStatusOrderByCancellationDateDesc(status.toUpperCase());
        }
        return refundRepository.findAllByOrderByCancellationDateDesc();
    }

    public Refund updateRefundStatus(String refundId, String newStatus) {
        Refund refund = refundRepository.findById(refundId)
                .orElseThrow(() -> new RuntimeException("Refund not found with id: " + refundId));

        String upperStatus = newStatus.toUpperCase();
        refund.setStatus(upperStatus);
        if ("PROCESSED".equals(upperStatus)) {
            refund.setProcessedAt(LocalDateTime.now().toString());
        } else if ("COMPLETED".equals(upperStatus)) {
            if (refund.getProcessedAt() == null) {
                refund.setProcessedAt(LocalDateTime.now().toString());
            }
            refund.setCompletedAt(LocalDateTime.now().toString());
        }

        return refundRepository.save(refund);
    }

    public List<CancellationPolicy> getAllPolicies() {
        return policyRepository.findAll();
    }

    public CancellationPolicy savePolicy(CancellationPolicy policy) {
        return policyRepository.save(policy);
    }
}
