package com.makemytrip.makemytrip.services;

import com.makemytrip.makemytrip.models.FlightNotification;
import com.makemytrip.makemytrip.models.FlightStatus;
import com.makemytrip.makemytrip.repositories.FlightNotificationRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FlightNotificationService {

    @Autowired
    private FlightNotificationRepository flightNotificationRepository;


    // Create notification for flight update
    public FlightNotification createNotification(
            FlightStatus flightStatus,
            String title,
            String message) {

        FlightNotification notification =
                new FlightNotification();

        notification.setFlightId(
                flightStatus.getFlightId()
        );

        notification.setFlightName(
                flightStatus.getFlightName()
        );

        notification.setTitle(title);

        notification.setMessage(message);

        notification.setStatus(
                flightStatus.getStatus()
        );

        notification.setCreatedAt(
                LocalDateTime.now().toString()
        );

        notification.setRead(false);

        return flightNotificationRepository.save(
                notification
        );
    }


    // Get notifications for one flight
    public List<FlightNotification> getFlightNotifications(
            String flightId) {

        return flightNotificationRepository
                .findByFlightIdOrderByCreatedAtDesc(
                        flightId
                );
    }
}