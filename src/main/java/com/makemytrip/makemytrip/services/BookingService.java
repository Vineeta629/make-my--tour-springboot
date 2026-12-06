package com.makemytrip.makemytrip.services;
import com.makemytrip.makemytrip.models.Users;
import com.makemytrip.makemytrip.models.Users.Booking;
import com.makemytrip.makemytrip.models.Flight;
import com.makemytrip.makemytrip.models.Hotel;
import com.makemytrip.makemytrip.repositories.UserRepository;
import com.makemytrip.makemytrip.repositories.FlightRepository;
import com.makemytrip.makemytrip.repositories.HotelRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.makemytrip.makemytrip.services.PriceFreezeService;
import com.makemytrip.makemytrip.models.PriceFreeze;
import com.makemytrip.makemytrip.services.DynamicPricingService;
import java.util.List;
import com.makemytrip.makemytrip.models.PriceFreeze;
import java.util.Optional;

import java.time.LocalDate;
import java.util.Optional;

@Service
public class BookingService {
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FlightRepository flightRepository;
    @Autowired
    private PriceFreezeService priceFreezeService;

    @Autowired
    private HotelRepository hotelRepository;
    @Autowired
    private DynamicPricingService pricingService;

    public Booking bookFlight(
            String userId,
            String flightId,
            int seats,
            double price
    ) {
        return bookFlight(userId, flightId, seats, price, null, false);
    }

    public Booking bookFlight(
            String userId,
            String flightId,
            int seats,
            double price,
            List<String> selectedSeats
    ) {
        return bookFlight(userId, flightId, seats, price, selectedSeats, false);
    }

    public Booking bookFlight(
            String userId,
            String flightId,
            int seats,
            double price,
            List<String> selectedSeats,
            boolean freezeApplied
    ) {
        Optional<Users> usersOptional = userRepository.findById(userId);
        Optional<Flight> flightOptional = flightRepository.findById(flightId);

        if (usersOptional.isPresent() && flightOptional.isPresent()) {

            Users user = usersOptional.get();
            Flight flight = flightOptional.get();

            if (seats <= 0) {
                throw new RuntimeException("Seats must be greater than zero");
            }

            if (selectedSeats != null && selectedSeats.size() > seats) {
                throw new RuntimeException("Cannot select more seats (" + selectedSeats.size() + ") than passenger count (" + seats + ")");
            }

            if (flight.getAvailableSeats() >= seats) {

                // Validate and reserve selected seats if provided
                double seatSurcharge = 0.0;
                if (selectedSeats != null && !selectedSeats.isEmpty()) {
                    List<com.makemytrip.makemytrip.models.FlightSeat> flightSeats = flight.getSeats();
                    if (flightSeats != null && !flightSeats.isEmpty()) {
                        for (String requestedSeat : selectedSeats) {
                            Optional<com.makemytrip.makemytrip.models.FlightSeat> matchedSeat = flightSeats.stream()
                                    .filter(s -> s.getSeatNumber().equalsIgnoreCase(requestedSeat))
                                    .findFirst();

                            if (matchedSeat.isPresent()) {
                                com.makemytrip.makemytrip.models.FlightSeat seat = matchedSeat.get();
                                if (seat.isBooked()) {
                                    throw new RuntimeException("Seat " + requestedSeat + " is already booked. Please choose another seat.");
                                }
                                seat.setBooked(true);
                                seat.setBookedByUserId(userId);
                                seatSurcharge += seat.getAdditionalPrice();
                            }
                        }
                    }
                }

                Optional<PriceFreeze> freezeOptional =
                        priceFreezeService.getValidFreeze(
                                userId,
                                flightId,
                                "FLIGHT"
                        );

                double finalPrice = price;
                System.out.println("Received booking price: " + price + " for seats: " + seats);

                if (freezeOptional.isPresent()) {
                    double lockedBaseFare =
                            freezeOptional.get().getLockedPrice();

                    if (freezeApplied) {
                        // Caller already computed total using lockedBaseFare * seats + taxes/services - discounts + seatSurcharge
                        finalPrice = price;
                    } else {
                        double currentBaseFare =
                                pricingService.calculateDynamicPrice(
                                        "FLIGHT",
                                        flightId,
                                        flight.getPrice()
                                );

                        double extraCharges = Math.max(0.0, price - (currentBaseFare * seats));
                        finalPrice = (lockedBaseFare * seats) + extraCharges;
                    }
                }

                finalPrice = Math.max(0.0, Math.round(finalPrice * 100.0) / 100.0);

                flight.setAvailableSeats(
                        flight.getAvailableSeats() - seats
                );
                flightRepository.save(flight);

                Booking booking = new Booking();
                booking.setId(java.util.UUID.randomUUID().toString());
                booking.setType("Flight");
                booking.setBookingId(flightId);
                booking.setDate(LocalDate.now().toString());
                booking.setCreatedAt(java.time.LocalDateTime.now().toString());
                booking.setStatus("CONFIRMED");
                booking.setQuantity(seats);
                if (selectedSeats != null && !selectedSeats.isEmpty()) {
                    booking.setSelectedSeats(selectedSeats);
                }
                System.out.println("Final booking price saved: " + finalPrice);
                booking.setTotalPrice(finalPrice);

                if (user.getBookings() == null) {
                    user.setBookings(new java.util.ArrayList<>());
                }
                user.getBookings().add(booking);
                userRepository.save(user);

                return booking;

            } else {
                throw new RuntimeException("Not enough seats available");
            }
        }

        throw new RuntimeException("User or flight not found");
    }

    public Booking bookhotel(
            String userId,
            String hotelId,
            int rooms,
            double price
    ) {
        return bookhotel(userId, hotelId, rooms, price, null);
    }

    public Booking bookhotel(
            String userId,
            String hotelId,
            int rooms,
            double price,
            String roomTypeId
    ) {
        Optional<Users> usersOptional = userRepository.findById(userId);
        Optional<Hotel> hotelOptional = hotelRepository.findById(hotelId);

        if (usersOptional.isPresent() && hotelOptional.isPresent()) {

            Users user = usersOptional.get();
            Hotel hotel = hotelOptional.get();

            if (rooms <= 0) {
                throw new RuntimeException("Rooms must be greater than zero");
            }

            if (hotel.getAvailableRooms() >= rooms) {

                String selectedRoomTypeName = "Standard Room";
                if (roomTypeId != null && !roomTypeId.isEmpty()) {
                    List<com.makemytrip.makemytrip.models.HotelRoomType> roomTypes = hotel.getRoomTypes();
                    if (roomTypes != null && !roomTypes.isEmpty()) {
                        for (com.makemytrip.makemytrip.models.HotelRoomType rt : roomTypes) {
                            if (rt.getTypeId().equalsIgnoreCase(roomTypeId)) {
                                if (rt.getAvailableCount() < rooms) {
                                    throw new RuntimeException("Not enough " + rt.getTypeName() + " rooms available.");
                                }
                                rt.setAvailableCount(rt.getAvailableCount() - rooms);
                                selectedRoomTypeName = rt.getTypeName();
                                break;
                            }
                        }
                    }
                }

                Optional<PriceFreeze> freezeOptional =
                        priceFreezeService.getValidFreeze(
                                userId,
                                hotelId,
                                "HOTEL"
                        );

                double finalPrice = price;

                if (freezeOptional.isPresent()) {
                    double lockedBaseFare =
                            freezeOptional.get().getLockedPrice();

                    double currentBaseFare =
                            pricingService.calculateDynamicPrice(
                                    "HOTEL",
                                    hotelId,
                                    hotel.getPricePerNight()
                            );

                    // Determine whether incoming price was already calculated using lockedBaseFare or currentBaseFare
                    double extraChargesWithLocked = price - (lockedBaseFare * rooms);
                    double extraChargesWithCurrent = price - (currentBaseFare * rooms);

                    double extraCharges;
                    if (extraChargesWithLocked >= 0 && (extraChargesWithCurrent < 0 || Math.abs(price - (lockedBaseFare * rooms)) < Math.abs(price - (currentBaseFare * rooms)))) {
                        extraCharges = extraChargesWithLocked;
                    } else {
                        extraCharges = Math.max(0.0, extraChargesWithCurrent);
                    }

                    finalPrice = (lockedBaseFare * rooms) + extraCharges;
                }

                finalPrice = Math.max(0.0, Math.round(finalPrice * 100.0) / 100.0);

                hotel.setAvailableRooms(
                        hotel.getAvailableRooms() - rooms
                );

                hotelRepository.save(hotel);

                Booking booking = new Booking();
                booking.setId(java.util.UUID.randomUUID().toString());
                booking.setType("Hotel");
                booking.setBookingId(hotelId);
                booking.setDate(LocalDate.now().toString());
                booking.setCreatedAt(java.time.LocalDateTime.now().toString());
                booking.setStatus("CONFIRMED");
                booking.setQuantity(rooms);
                booking.setSelectedRoomType(selectedRoomTypeName);
                booking.setTotalPrice(finalPrice);

                if (user.getBookings() == null) {
                    user.setBookings(new java.util.ArrayList<>());
                }
                user.getBookings().add(booking);
                userRepository.save(user);

                return booking;

            } else {
                throw new RuntimeException("Not enough rooms available");
            }
        }

        throw new RuntimeException("User or hotel not found");
    }
}