package com.makemytrip.makemytrip.controllers;

import com.makemytrip.makemytrip.models.FlightStatus;
import com.makemytrip.makemytrip.services.FlightStatusService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/flight-status")
@CrossOrigin
public class FlightStatusController {

    @Autowired
    private FlightStatusService flightStatusService;


    // Get status of one flight
    @GetMapping("/{flightId}")
    public FlightStatus getFlightStatus(@PathVariable String flightId) {

        return flightStatusService.getFlightStatus(flightId);
    }


    // Get all flight statuses
    @GetMapping
    public List<FlightStatus> getAllFlightStatuses() {

        return flightStatusService.getAllFlightStatuses();
    }


    // Update flight status
    @PutMapping("/{flightId}")
    public FlightStatus updateFlightStatus(
            @PathVariable String flightId,
            @RequestParam String status,
            @RequestParam String reason,
            @RequestParam String estimatedDepartureTime,
            @RequestParam String estimatedArrivalTime) {

        return flightStatusService.updateFlightStatus(
                flightId,
                status,
                reason,
                estimatedDepartureTime,
                estimatedArrivalTime
        );
    }
}