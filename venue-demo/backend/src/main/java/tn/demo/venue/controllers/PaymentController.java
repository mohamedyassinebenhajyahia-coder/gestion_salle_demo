package tn.demo.venue.controllers;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import tn.demo.venue.dto.PaymentDtos;
import tn.demo.venue.entities.Booking;
import tn.demo.venue.entities.Payment;
import tn.demo.venue.repos.BookingRepository;
import tn.demo.venue.repos.PaymentRepository;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class PaymentController {

    private final BookingRepository bookingRepo;
    private final PaymentRepository paymentRepo;

    public PaymentController(BookingRepository bookingRepo, PaymentRepository paymentRepo) {
        this.bookingRepo = bookingRepo;
        this.paymentRepo = paymentRepo;
    }

    @GetMapping("/bookings/{bookingId}/payments")
    public List<PaymentDtos.PaymentView> list(@PathVariable Long bookingId) {
        return paymentRepo.findByBookingIdOrderByPaidAtAsc(bookingId).stream().map(this::toView).toList();
    }

    @PostMapping("/bookings/{bookingId}/payments")
    public PaymentDtos.PaymentView create(@PathVariable Long bookingId, @Valid @RequestBody PaymentDtos.CreatePaymentRequest req) {
        Booking b = bookingRepo.findById(bookingId).orElseThrow();
        Payment p = new Payment();
        p.setBooking(b);
        p.setPaidAt(req.paidAt);
        p.setAmount(req.amount);
        p.setMethod(req.method);
        p.setPaymentType(req.paymentType);
        p.setReference(req.reference);
        return toView(paymentRepo.save(p));
    }

    private PaymentDtos.PaymentView toView(Payment p) {
        PaymentDtos.PaymentView v = new PaymentDtos.PaymentView();
        v.id = p.getId();
        v.paidAt = p.getPaidAt();
        v.amount = p.getAmount();
        v.method = p.getMethod();
        v.paymentType = p.getPaymentType();
        v.reference = p.getReference();
        return v;
    }
}
