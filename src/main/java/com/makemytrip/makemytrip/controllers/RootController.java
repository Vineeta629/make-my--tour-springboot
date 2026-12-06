
package com.makemytrip.makemytrip.controllers;

import com.makemytrip.makemytrip.models.Flight;
import com.makemytrip.makemytrip.models.Hotel;
import com.makemytrip.makemytrip.models.DynamicPriceResponse;
import com.makemytrip.makemytrip.repositories.FlightRepository;
import com.makemytrip.makemytrip.repositories.HotelRepository;
import com.makemytrip.makemytrip.services.DynamicPricingService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.ArrayList;

@RestController
@CrossOrigin(origins = "*")
public class RootController {

    @Autowired
    private HotelRepository hotelRepository;

    @Autowired
    private FlightRepository flightRepository;

    @Autowired
    private DynamicPricingService pricingService;

    @GetMapping("/")
    public String home() {
        return "It's running on port 8081!";
    }

    @GetMapping("/hotel")
    public ResponseEntity<List<DynamicPriceResponse>> getallhotel() {

        List<Hotel> hotels = hotelRepository.findAll();

        List<DynamicPriceResponse> response = new ArrayList<>();

        for (Hotel hotel : hotels) {

            double basePrice = hotel.getPricePerNight();

            double dynamicPrice = pricingService.calculateDynamicPrice(
                    "HOTEL",
                    hotel.getId(),
                    basePrice
            );

            double increasePercent = basePrice > 0
                    ? ((dynamicPrice - basePrice) / basePrice) * 100
                    : 0;

            response.add(new DynamicPriceResponse(
                    hotel,
                    basePrice,
                    dynamicPrice,
                    Math.round(increasePercent * 100.0) / 100.0,
                    "Dynamic pricing applied"
            ));
        }

        return ResponseEntity.ok(response);
    }

    @GetMapping("/flight")
    public ResponseEntity<List<DynamicPriceResponse>> getallflights() {

        List<Flight> flights = flightRepository.findAll();

        List<DynamicPriceResponse> response = new ArrayList<>();

        for (Flight flight : flights) {

            double basePrice = flight.getPrice();

            double dynamicPrice = pricingService.calculateDynamicPrice(
                    "FLIGHT",
                    flight.getId(),
                    basePrice
            );

            double increasePercent = basePrice > 0
                    ? ((dynamicPrice - basePrice) / basePrice) * 100
                    : 0;

            response.add(new DynamicPriceResponse(
                    flight,
                    basePrice,
                    dynamicPrice,
                    Math.round(increasePercent * 100.0) / 100.0,
                    "Dynamic pricing applied"
            ));
        }

        return ResponseEntity.ok(response);
    }
}
