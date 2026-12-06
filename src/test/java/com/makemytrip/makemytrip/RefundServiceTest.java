package com.makemytrip.makemytrip;

import com.makemytrip.makemytrip.models.CancellationPolicy;
import com.makemytrip.makemytrip.models.Flight;
import com.makemytrip.makemytrip.models.Hotel;
import com.makemytrip.makemytrip.models.Refund;
import com.makemytrip.makemytrip.models.Users;
import com.makemytrip.makemytrip.repositories.CancellationPolicyRepository;
import com.makemytrip.makemytrip.repositories.FlightRepository;
import com.makemytrip.makemytrip.repositories.HotelRepository;
import com.makemytrip.makemytrip.repositories.RefundRepository;
import com.makemytrip.makemytrip.repositories.UserRepository;
import com.makemytrip.makemytrip.services.RefundService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RefundServiceTest {

    @Mock
    private RefundRepository refundRepository;

    @Mock
    private CancellationPolicyRepository policyRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private FlightRepository flightRepository;

    @Mock
    private HotelRepository hotelRepository;

    @InjectMocks
    private RefundService refundService;

    private List<CancellationPolicy> activePolicies;

    @BeforeEach
    void setUp() {
        activePolicies = new ArrayList<>();
        activePolicies.add(new CancellationPolicy("ALL", 24, 50.0, 0.0, "50% refund when cancellation happens within 24 hours of reservation", true));
        activePolicies.add(new CancellationPolicy("ALL", 999999, 20.0, 0.0, "20% refund after 24 hours of reservation", true));

        when(policyRepository.findByActiveTrue()).thenReturn(new ArrayList<>(activePolicies));
    }

    @Test
    void cancellationsWithin24HoursAlwaysReturn50PercentForFlightAndHotel() {
        LocalDateTime cancelTime = LocalDateTime.of(2026, 12, 6, 12, 0);
        long[] minuteOffsets = new long[] { 0L, 60L, 600L, 1200L, 1440L }; // immediate, 1h, 10h, 20h, 24h

        for (String type : new String[] { "Flight", "Hotel" }) {
            for (long mins : minuteOffsets) {
                Map<String, Object> result = refundService.calculateRefundAt(
                        type, cancelTime.minusMinutes(mins).toString(), null, 10000.0, cancelTime);

                assertEquals(50.0, result.get("refundPercentage"), type + " at " + mins + "m should be 50%");
                assertEquals(5000.0, result.get("refundAmount"), type + " at " + mins + "m refundAmount");
                assertEquals(5000.0, result.get("cancellationFee"), type + " at " + mins + "m deduction");
                assertEquals(50.0, result.get("deductionPercentage"));
            }
        }
    }

    @Test
    void cancellationAfterTwentyFourHoursReturnsTwentyPercentRefund() {
        LocalDateTime cancelTime = LocalDateTime.of(2026, 12, 6, 18, 0);

        // 24h 30m (1470 minutes) must NOT fall into 24-hour tier
        Map<String, Object> afterDayResult = refundService.calculateRefundAt(
                "Flight", cancelTime.minusMinutes(1470).toString(), null, 10000.0, cancelTime);

        assertEquals(20.0, afterDayResult.get("refundPercentage"));
        assertEquals(2000.0, afterDayResult.get("refundAmount"));
        assertEquals(8000.0, afterDayResult.get("cancellationFee"));
        assertEquals(80.0, afterDayResult.get("deductionPercentage"));
    }

    @Test
    void cancelFlightAndHotelBookingsWithin24HoursPersistFiftyPercentRefundAndDeduction() {
        Users user = new Users();
        ReflectionTestUtils.setField(user, "_id", "user-1");
        ReflectionTestUtils.setField(user, "email", "traveler@example.com");
        user.setFirstName("Asha");
        user.setLastName("Rao");

        Users.Booking flightBooking = new Users.Booking();
        flightBooking.setId("bkg-flight-immediate");
        flightBooking.setBookingId("flight-1");
        flightBooking.setType("Flight");
        flightBooking.setQuantity(2);
        flightBooking.setTotalPrice(9000.0);
        flightBooking.setStatus("CONFIRMED");
        flightBooking.setCreatedAt(LocalDateTime.now().toString()); // immediate

        Users.Booking hotelBooking = new Users.Booking();
        hotelBooking.setId("bkg-hotel-10h");
        hotelBooking.setBookingId("hotel-1");
        hotelBooking.setType("Hotel");
        hotelBooking.setQuantity(1);
        hotelBooking.setTotalPrice(6400.0);
        hotelBooking.setStatus("CONFIRMED");
        hotelBooking.setCreatedAt(LocalDateTime.now().minusHours(10).toString()); // 10 hours ago

        user.setBookings(new ArrayList<>(List.of(flightBooking, hotelBooking)));

        Flight flight = new Flight();
        flight.setId("flight-1");
        flight.setAvailableSeats(10);

        Hotel hotel = new Hotel();
        hotel.setId("hotel-1");
        hotel.setAvailableRooms(5);

        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));
        when(refundRepository.existsByBookingReferenceAndStatusIn(eq("bkg-flight-immediate"), anyList())).thenReturn(false);
        when(refundRepository.existsByBookingReferenceAndStatusIn(eq("bkg-hotel-10h"), anyList())).thenReturn(false);
        when(flightRepository.findById("flight-1")).thenReturn(Optional.of(flight));
        when(hotelRepository.findById("hotel-1")).thenReturn(Optional.of(hotel));
        when(userRepository.save(any(Users.class))).thenAnswer(inv -> inv.getArgument(0));
        when(refundRepository.save(any(Refund.class))).thenAnswer(inv -> {
            Refund saved = inv.getArgument(0);
            if (saved.getId() == null) saved.setId("ref-" + saved.getBookingType().toLowerCase());
            return saved;
        });

        Refund flightRefund = refundService.cancelBooking("user-1", "bkg-flight-immediate", "Change of travel plans", "Immediate flight cancel");
        assertEquals(4500.0, flightRefund.getRefundAmount());
        assertEquals(4500.0, flightRefund.getCancellationFee());
        assertEquals(50.0, flightRefund.getRefundPercentage());
        assertEquals("PENDING", flightRefund.getStatus());
        assertEquals("CANCELLED", flightBooking.getStatus());
        assertEquals(4500.0, flightBooking.getRefundAmount());
        assertEquals(4500.0, flightBooking.getCancellationFee());
        assertEquals(12, flight.getAvailableSeats());

        Refund hotelRefund = refundService.cancelBooking("user-1", "bkg-hotel-10h", "Change of travel plans", "10h hotel cancel");
        assertEquals(3200.0, hotelRefund.getRefundAmount());
        assertEquals(3200.0, hotelRefund.getCancellationFee());
        assertEquals(50.0, hotelRefund.getRefundPercentage());
        assertEquals("PENDING", hotelRefund.getStatus());
        assertEquals("CANCELLED", hotelBooking.getStatus());
        assertEquals(3200.0, hotelBooking.getRefundAmount());
        assertEquals(3200.0, hotelBooking.getCancellationFee());
        assertEquals(6, hotel.getAvailableRooms());

        when(refundRepository.findById("ref-hotel")).thenReturn(Optional.of(hotelRefund));
        Refund processed = refundService.updateRefundStatus("ref-hotel", "PROCESSED");
        assertEquals("PROCESSED", processed.getStatus());
        assertNotNull(processed.getProcessedAt());

        Refund completed = refundService.updateRefundStatus("ref-hotel", "COMPLETED");
        assertEquals("COMPLETED", completed.getStatus());
        assertNotNull(completed.getCompletedAt());
    }
}
