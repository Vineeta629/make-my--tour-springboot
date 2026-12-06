package com.makemytrip.makemytrip.controllers;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.makemytrip.makemytrip.models.Users;
import com.makemytrip.makemytrip.services.BookingService;

@RestController

@RequestMapping("/booking")
@CrossOrigin(origins = "*")
public class BookingController {
    @Autowired
    private BookingService bookingService;

    @PostMapping("/flight")
    public ResponseEntity<?> bookFlight(
            @RequestParam String userId,
            @RequestParam String flightId,
            @RequestParam int seats,
            @RequestParam double price,
            @RequestParam(required = false) java.util.List<String> selectedSeats,
            @RequestParam(required = false, defaultValue = "false") boolean freezeApplied
    ) {
        try {
            return ResponseEntity.ok(bookingService.bookFlight(userId, flightId, seats, price, selectedSeats, freezeApplied));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/hotel")
    public ResponseEntity<?> bookhotel(
            @RequestParam String userId,
            @RequestParam String hotelId,
            @RequestParam int rooms,
            @RequestParam double price,
            @RequestParam(required = false) String roomTypeId
    ) {
        try {
            return ResponseEntity.ok(bookingService.bookhotel(userId, hotelId, rooms, price, roomTypeId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("message", e.getMessage()));
        }
    }
}