package com.makemytrip.makemytrip.services;

import com.makemytrip.makemytrip.models.Flight;
import com.makemytrip.makemytrip.models.FlightStatus;
import com.makemytrip.makemytrip.repositories.FlightRepository;
import com.makemytrip.makemytrip.repositories.FlightStatusRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class FlightStatusService {

    @Autowired
    private FlightStatusRepository flightStatusRepository;

    @Autowired
    private FlightRepository flightRepository;
    @Autowired
    private FlightNotificationService flightNotificationService;


    // Get status of one flight
    public FlightStatus getFlightStatus(String flightId) {

        Optional<FlightStatus> existingStatus =
                flightStatusRepository.findByFlightId(flightId);

        if (existingStatus.isPresent()) {
            return existingStatus.get();
        }

        Optional<Flight> flightOptional =
                flightRepository.findById(flightId);

        if (flightOptional.isEmpty()) {
            throw new RuntimeException("Flight not found");
        }

        Flight flight = flightOptional.get();

        FlightStatus status = new FlightStatus();

        status.setFlightId(flight.getId());
        status.setFlightName(flight.getFlightName());

        status.setStatus("On Time");
        status.setReason("Flight is operating as scheduled");

        status.setDepartureTime(flight.getDepartureTime());
        status.setEstimatedDepartureTime(flight.getDepartureTime());

        status.setArrivalTime(flight.getArrivalTime());
        status.setEstimatedArrivalTime(flight.getArrivalTime());

        status.setLastUpdated(
                LocalDateTime.now().toString()
        );

        return flightStatusRepository.save(status);
    }


    // Get all flight statuses
    public List<FlightStatus> getAllFlightStatuses() {

        return flightStatusRepository.findAll();
    }


    // Admin/manual status update
    public FlightStatus updateFlightStatus(
            String flightId,
            String status,
            String reason,
            String estimatedDepartureTime,
            String estimatedArrivalTime) {

        FlightStatus flightStatus = getFlightStatus(flightId);

        flightStatus.setStatus(status);
        flightStatus.setReason(reason);

        flightStatus.setEstimatedDepartureTime(
                estimatedDepartureTime
        );

        flightStatus.setEstimatedArrivalTime(
                estimatedArrivalTime
        );

        flightStatus.setLastUpdated(
                LocalDateTime.now().toString()
        );

        return flightStatusRepository.save(flightStatus);
    }


    // Mock real-time flight status updates
    @Scheduled(fixedRate = 30000)
    public void updateFlightStatusesAutomatically() {

        List<FlightStatus> statuses =
                flightStatusRepository.findAll();

        for (FlightStatus flightStatus : statuses) {

            String currentStatus =
                    flightStatus.getStatus();


            // ON TIME → DELAYED
            if ("On Time".equals(currentStatus)) {

                flightStatus.setStatus("Delayed");
                flightStatus.setReason(
                        "Flight delayed by 1 hour due to weather conditions"
                );

                flightStatus.setEstimatedDepartureTime(
                        addOneHour(
                                flightStatus.getDepartureTime()
                        )
                );

                flightStatus.setEstimatedArrivalTime(
                        addOneHour(
                                flightStatus.getArrivalTime()
                        )
                );
                flightNotificationService.createNotification(
                        flightStatus,
                        "Flight Delayed",
                        "Your flight " + flightStatus.getFlightName()
                                + " is delayed by 1 hour. "
                                + "Revised departure: "
                                + flightStatus.getEstimatedDepartureTime()
                                + ", revised arrival: "
                                + flightStatus.getEstimatedArrivalTime()
                );
            }


            // DELAYED → BOARDING
            else if ("Delayed".equals(currentStatus)) {

                flightStatus.setStatus("Boarding");

                flightStatus.setReason(
                        "Boarding has started at the departure gate"
                );

                flightNotificationService.createNotification(
                        flightStatus,
                        "Boarding Started",
                        "Flight " + flightStatus.getFlightName()
                                + " is now boarding. Estimated departure: "
                                + flightStatus.getEstimatedDepartureTime()
                );
            }


            // BOARDING → DEPARTED
            else if ("Boarding".equals(currentStatus)) {

                flightStatus.setStatus("Departed");

                flightStatus.setReason(
                        "Flight has departed"
                );

                // Mock dynamic ETA update
                flightStatus.setEstimatedArrivalTime(
                        addMinutes(
                                flightStatus.getEstimatedArrivalTime(),
                                15
                        )
                );

                flightNotificationService.createNotification(
                        flightStatus,
                        "Flight Departed",
                        "Flight " + flightStatus.getFlightName()
                                + " has departed. "
                                + "Updated estimated arrival: "
                                + flightStatus.getEstimatedArrivalTime()
                );
            }


            // DEPARTED → LANDED
            else if ("Departed".equals(currentStatus)) {

                flightStatus.setStatus("Landed");

                flightStatus.setReason(
                        "Flight has landed successfully"
                );

                // Final arrival time after landing
                flightStatus.setEstimatedArrivalTime(
                        flightStatus.getEstimatedArrivalTime()
                );

                flightNotificationService.createNotification(
                        flightStatus,
                        "Flight Landed",
                        "Flight " + flightStatus.getFlightName()
                                + " has landed successfully. "
                                + "Final arrival time: "
                                + flightStatus.getEstimatedArrivalTime()
                );
            }


            flightStatus.setLastUpdated(
                    LocalDateTime.now().toString()
            );

            flightStatusRepository.save(flightStatus);
        }
    }


    // Adds one hour to a time like 10:30 or ISO yyyy-MM-ddTHH:mm
    private String addOneHour(String time) {
        return addMinutes(time, 60);
    }

    // Adds minutes to a time like 10:30 or ISO yyyy-MM-ddTHH:mm
    private String addMinutes(String time, int minutesToAdd) {
        try {
            if (time == null || time.trim().isEmpty()) {
                return time;
            }
            if (time.contains("T")) {
                LocalDateTime dt = LocalDateTime.parse(time.trim());
                return dt.plusMinutes(minutesToAdd).toString();
            }

            String[] parts = time.trim().split(":");
            int hour = Integer.parseInt(parts[0]);
            int minute = Integer.parseInt(parts[1]);

            minute = minute + minutesToAdd;
            hour = (hour + (minute / 60)) % 24;
            minute = minute % 60;

            return String.format("%02d:%02d", hour, minute);
        } catch (Exception e) {
            return time;
        }
    }
}