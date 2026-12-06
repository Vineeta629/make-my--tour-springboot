package com.makemytrip.makemytrip.controllers;

import com.makemytrip.makemytrip.models.FlightNotification;
import com.makemytrip.makemytrip.services.FlightNotificationService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/flight-notifications")
@CrossOrigin
public class FlightNotificationController {

    @Autowired
    private FlightNotificationService flightNotificationService;


    // Get notifications for one flight
    @GetMapping("/{flightId}")
    public List<FlightNotification> getFlightNotifications(
            @PathVariable String flightId) {

        return flightNotificationService
                .getFlightNotifications(flightId);
    }
}