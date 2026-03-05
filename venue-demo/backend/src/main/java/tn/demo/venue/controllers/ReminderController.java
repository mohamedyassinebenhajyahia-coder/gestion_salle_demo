package tn.demo.venue.controllers;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import tn.demo.venue.dto.ReminderDtos;
import tn.demo.venue.entities.Booking;
import tn.demo.venue.entities.ReminderLog;
import tn.demo.venue.repos.BookingRepository;
import tn.demo.venue.repos.ReminderLogRepository;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class ReminderController {

    private final BookingRepository bookingRepo;
    private final ReminderLogRepository reminderRepo;

    public ReminderController(BookingRepository bookingRepo, ReminderLogRepository reminderRepo) {
        this.bookingRepo = bookingRepo;
        this.reminderRepo = reminderRepo;
    }

    @GetMapping("/bookings/{bookingId}/reminders")
    public List<ReminderLog> list(@PathVariable Long bookingId) {
        return reminderRepo.findByBookingIdOrderBySentAtDesc(bookingId);
    }

    @PostMapping("/bookings/{bookingId}/reminders/send")
    public ReminderLog send(@PathVariable Long bookingId, @Valid @RequestBody ReminderDtos.SendReminderRequest req) {
        Booking b = bookingRepo.findById(bookingId).orElseThrow();
        String preview = "Template=" + req.template + " via " + req.channel + " (demo, not actually sent)";
        return reminderRepo.save(new ReminderLog(b, req.channel, req.template, preview));
    }
}
