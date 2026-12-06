package com.makemytrip.makemytrip.controllers;

import com.makemytrip.makemytrip.models.*;
import com.makemytrip.makemytrip.repositories.FlightRepository;
import com.makemytrip.makemytrip.repositories.HotelRepository;
import com.makemytrip.makemytrip.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class SeatRoomController {

    @Autowired
    private FlightRepository flightRepository;

    @Autowired
    private HotelRepository hotelRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/flight/{id}/seats")
    public ResponseEntity<List<FlightSeat>> getFlightSeats(@PathVariable String id) {
        Optional<Flight> flightOpt = flightRepository.findById(id);
        if (flightOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Flight flight = flightOpt.get();
        List<FlightSeat> seats = flight.getSeats();

        if (seats == null || seats.isEmpty()) {
            seats = generateDefaultSeats(flight.getId());
            flight.setSeats(seats);
            flightRepository.save(flight);
        }

        return ResponseEntity.ok(seats);
    }

    private List<FlightSeat> generateDefaultSeats(String flightId) {
        List<FlightSeat> seats = new ArrayList<>();
        char[] cols = {'A', 'B', 'C', 'D', 'E', 'F'};

        // Generate 15 rows: 1-2 Premium, 3-5 Extra Legroom, 6-15 Standard
        for (int row = 1; row <= 15; row++) {
            for (char col : cols) {
                String seatNum = row + String.valueOf(col);
                String type = "STANDARD";
                double addPrice = 0.0;

                if (row <= 2) {
                    type = "PREMIUM";
                    addPrice = 850.0;
                } else if (row <= 5) {
                    type = "EXTRA_LEGROOM";
                    addPrice = 450.0;
                }

                // Deterministically mark some seats as already booked for realistic map display
                boolean isBooked = (row % 3 == 0 && (col == 'B' || col == 'E')) || (row == 4 && col == 'A') || (row == 7 && col == 'C');

                seats.add(new FlightSeat(seatNum, type, addPrice, isBooked));
            }
        }
        return seats;
    }

    @GetMapping("/hotel/{id}/rooms")
    public ResponseEntity<List<HotelRoomType>> getHotelRooms(@PathVariable String id) {
        Optional<Hotel> hotelOpt = hotelRepository.findById(id);
        if (hotelOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Hotel hotel = hotelOpt.get();
        List<HotelRoomType> roomTypes = hotel.getRoomTypes();

        if (roomTypes == null || roomTypes.isEmpty()) {
            roomTypes = generateDefaultRoomTypes(hotel);
            hotel.setRoomTypes(roomTypes);
            hotelRepository.save(hotel);
        }

        return ResponseEntity.ok(roomTypes);
    }

    private List<HotelRoomType> generateDefaultRoomTypes(Hotel hotel) {
        List<HotelRoomType> types = new ArrayList<>();
        types.add(new HotelRoomType(
                "STD",
                "Standard Room",
                "Comfortable cozy room with essential amenities, Queen bed, and city view.",
                0.0,
                "2 Adults",
                "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800",
                Math.max(5, hotel.getAvailableRooms()),
                Arrays.asList("Free Wi-Fi", "Air Conditioning", "Ensuite Bathroom", "Electric Kettle")
        ));

        types.add(new HotelRoomType(
                "DLX",
                "Deluxe Balcony Room",
                "Spacious upgraded room featuring King size bed, private balcony, and garden or pool view.",
                1200.0,
                "2 Adults, 1 Child",
                "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800",
                Math.max(3, hotel.getAvailableRooms() / 2),
                Arrays.asList("Free Wi-Fi", "King Bed", "Private Balcony", "Mini Bar", "Complimentary Breakfast")
        ));

        types.add(new HotelRoomType(
                "STE",
                "Executive Luxury Suite",
                "Premium expansive suite with separate living area, panoramic views, and deep-soaking bathtub.",
                2800.0,
                "3 Adults",
                "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800",
                Math.max(2, hotel.getAvailableRooms() / 3),
                Arrays.asList("Free Wi-Fi", "Living Lounge", "Bathtub & Jacuzzi", "Club Lounge Access", "Breakfast Included")
        ));

        types.add(new HotelRoomType(
                "PRE",
                "Presidential Panoramic Suite",
                "Top-tier luxury penthouse suite with private terrace, personal butler, and complimentary dining.",
                5500.0,
                "4 Adults",
                "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800",
                2,
                Arrays.asList("Private Terrace", "Personal Butler", "All Meals Included", "Airport Luxury Transfer")
        ));

        return types;
    }

    @PostMapping("/user/{userId}/preferences")
    public ResponseEntity<UserPreferences> saveUserPreferences(
            @PathVariable String userId,
            @RequestBody UserPreferences preferences
    ) {
        Optional<Users> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Users user = userOpt.get();
        user.setPreferences(preferences);
        userRepository.save(user);
        return ResponseEntity.ok(preferences);
    }

    @GetMapping("/user/{userId}/preferences")
    public ResponseEntity<UserPreferences> getUserPreferences(@PathVariable String userId) {
        Optional<Users> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(userOpt.get().getPreferences());
    }
}
