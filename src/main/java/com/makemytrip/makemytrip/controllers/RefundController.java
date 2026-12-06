package com.makemytrip.makemytrip.controllers;

import com.makemytrip.makemytrip.models.CancellationPolicy;
import com.makemytrip.makemytrip.models.Refund;
import com.makemytrip.makemytrip.services.RefundService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/refund")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class RefundController {

    @Autowired
    private RefundService refundService;

    public static class CancelRequest {
        private String userId;
        private String bookingReference;
        private String reason;
        private String notes;

        public String getUserId() {
            return userId;
        }

        public void setUserId(String userId) {
            this.userId = userId;
        }

        public String getBookingReference() {
            return bookingReference;
        }

        public void setBookingReference(String bookingReference) {
            this.bookingReference = bookingReference;
        }

        public String getReason() {
            return reason;
        }

        public void setReason(String reason) {
            this.reason = reason;
        }

        public String getNotes() {
            return notes;
        }

        public void setNotes(String notes) {
            this.notes = notes;
        }
    }

    @PostMapping("/cancel")
    public ResponseEntity<?> cancelBooking(@RequestBody CancelRequest request) {
        try {
            Refund refund = refundService.cancelBooking(
                    request.getUserId(),
                    request.getBookingReference(),
                    request.getReason(),
                    request.getNotes()
            );
            return ResponseEntity.ok(refund);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/preview")
    public ResponseEntity<Map<String, Object>> previewRefund(
            @RequestParam String bookingType,
            @RequestParam(required = false) String createdAt,
            @RequestParam(required = false) String date,
            @RequestParam double originalPrice
    ) {
        Map<String, Object> preview = refundService.calculateRefund(bookingType, createdAt, date, originalPrice);
        return ResponseEntity.ok(preview);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Refund>> getUserRefunds(@PathVariable String userId) {
        return ResponseEntity.ok(refundService.getUserRefunds(userId));
    }

    @GetMapping("/all")
    public ResponseEntity<List<Refund>> getAllRefunds(@RequestParam(required = false) String status) {
        return ResponseEntity.ok(refundService.getAllRefunds(status));
    }

    @PutMapping("/{refundId}/status")
    public ResponseEntity<?> updateRefundStatus(
            @PathVariable String refundId,
            @RequestParam String status
    ) {
        try {
            Refund updated = refundService.updateRefundStatus(refundId, status);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/policies")
    public ResponseEntity<List<CancellationPolicy>> getPolicies() {
        return ResponseEntity.ok(refundService.getAllPolicies());
    }

    @PostMapping("/policies")
    public ResponseEntity<CancellationPolicy> savePolicy(@RequestBody CancellationPolicy policy) {
        return ResponseEntity.ok(refundService.savePolicy(policy));
    }
}
