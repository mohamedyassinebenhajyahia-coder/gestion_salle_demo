package tn.demo.venue.controllers;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import tn.demo.venue.dto.BookingDtos;
import tn.demo.venue.entities.Booking;
import tn.demo.venue.services.BookingService;
import org.springframework.http.ResponseEntity;
import java.util.Map;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping
    public List<BookingDtos.BookingCalendarItem> list(
            @RequestParam(required = false) Long roomId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) LocalDateTime from,
            @RequestParam(required = false) LocalDateTime to,
            @RequestParam(required = false) String search
    ) {
        return bookingService.search(roomId, status, from, to, search).stream().map(bookingService::toCalendar).toList();
    }

    @GetMapping("/{id}")
    public BookingDtos.BookingDetails get(@PathVariable Long id) {
        Booking b = bookingService.getById(id);
        return bookingService.toDetails(b);
    }

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody BookingDtos.CreateOrUpdateBookingRequest req) {
        try {
            Booking b = bookingService.create(req);
            return ResponseEntity.ok(bookingService.toDetails(b));
        } catch (IllegalStateException ex) {
            if ("CONFLICT".equals(ex.getMessage())) {
                return ResponseEntity.status(409).body(Map.of("message", "Créneau déjà réservé pour cette salle"));
            }
            throw ex;
        }
    }

    @PutMapping("/{id}")
    public BookingDtos.BookingDetails update(@PathVariable Long id, @Valid @RequestBody BookingDtos.CreateOrUpdateBookingRequest req) {
        Booking b = bookingService.update(id, req);
        return bookingService.toDetails(b);
    }

    @PatchMapping("/{id}/status")
    public BookingDtos.BookingDetails patchStatus(@PathVariable Long id, @Valid @RequestBody BookingDtos.PatchStatusRequest req) {
        Booking b = bookingService.patchStatus(id, req.status);
        return bookingService.toDetails(b);
    }

    @GetMapping("/calendar")
    public List<BookingDtos.BookingCalendarItem> calendar(
            @RequestParam(required = false) Long roomId,
            @RequestParam LocalDateTime from,
            @RequestParam LocalDateTime to
    ) {
        return bookingService.inRange(roomId, from, to).stream().map(bookingService::toCalendar).toList();
    }
}
