package tn.demo.venue.services;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.demo.venue.common.Enums.BookingStatus;
import tn.demo.venue.dto.BookingDtos;
import tn.demo.venue.entities.Booking;
import tn.demo.venue.entities.Customer;
import tn.demo.venue.entities.Room;
import tn.demo.venue.repos.BookingRepository;
import tn.demo.venue.repos.CustomerRepository;
import tn.demo.venue.repos.PaymentRepository;
import tn.demo.venue.repos.RoomRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepo;
    private final RoomRepository roomRepo;
    private final CustomerRepository customerRepo;
    private final PaymentRepository paymentRepo;

    public BookingService(BookingRepository bookingRepo, RoomRepository roomRepo, CustomerRepository customerRepo, PaymentRepository paymentRepo) {
        this.bookingRepo = bookingRepo;
        this.roomRepo = roomRepo;
        this.customerRepo = customerRepo;
        this.paymentRepo = paymentRepo;
    }

    
    public Booking getById(Long id) {
        return bookingRepo.findById(id).orElseThrow();
    }

    public List<Booking> search(Long roomId, String status, LocalDateTime from, LocalDateTime to, String q) {
        return bookingRepo.search(roomId, status, from, to, q);
    }

    public List<Booking> inRange(Long roomId, LocalDateTime from, LocalDateTime to) {
        return bookingRepo.findInRange(roomId, from, to);
    }

    @Transactional
    public Booking create(BookingDtos.CreateOrUpdateBookingRequest req) {
        Room room = roomRepo.findById(req.roomId).orElseThrow();
        Customer customer = customerRepo.findById(req.customerId).orElseThrow();

        Booking b = new Booking();
        b.setRoom(room);
        b.setCustomer(customer);
        b.setStartDt(req.start);
        b.setEndDt(req.end);
        b.setStatus(req.status != null ? req.status : BookingStatus.OPTION);
        b.setTotalPrice(req.totalPrice != null ? req.totalPrice : room.getBasePrice());
        b.setDepositAmount(req.depositAmount != null ? req.depositAmount : room.getDepositDefault());
        b.setNotes(req.notes);
        // --- Anti-conflit: même salle + chevauchement horaire (sauf CANCELLED)
        var conflicts = bookingRepo.findInRange(room.getId(), req.start, req.end).stream()
                .filter(x -> x.getStatus() != BookingStatus.CANCELLED)
                .toList();

        if (!conflicts.isEmpty()) {
            throw new IllegalStateException("CONFLICT");
        }
        return bookingRepo.save(b);
    }

    @Transactional
    public Booking update(Long id, BookingDtos.CreateOrUpdateBookingRequest req) {
        Booking b = bookingRepo.findById(id).orElseThrow();
        Room room = roomRepo.findById(req.roomId).orElseThrow();
        Customer customer = customerRepo.findById(req.customerId).orElseThrow();

        b.setRoom(room);
        b.setCustomer(customer);
        b.setStartDt(req.start);
        b.setEndDt(req.end);
        if (req.status != null) b.setStatus(req.status);
        if (req.totalPrice != null) b.setTotalPrice(req.totalPrice);
        if (req.depositAmount != null) b.setDepositAmount(req.depositAmount);
        b.setNotes(req.notes);
        return bookingRepo.save(b);
    }

    @Transactional
    public Booking patchStatus(Long id, BookingStatus status) {
        Booking b = bookingRepo.findById(id).orElseThrow();
        b.setStatus(status);
        return bookingRepo.save(b);
    }

    public BookingDtos.BookingDetails toDetails(Booking b) {
        Long paid = paymentRepo.sumByBooking(b.getId());
        BookingDtos.BookingDetails d = new BookingDtos.BookingDetails();
        d.id = b.getId();
        d.room = new BookingDtos.RoomMini(b.getRoom().getId(), b.getRoom().getName());
        d.customer = new BookingDtos.CustomerMini(b.getCustomer().getId(), b.getCustomer().getFullName(), b.getCustomer().getPhone());
        d.start = b.getStartDt();
        d.end = b.getEndDt();
        d.status = b.getStatus();
        d.totalPrice = b.getTotalPrice();
        d.depositAmount = b.getDepositAmount();
        d.paidAmount = paid;
        d.remainingAmount = Math.max(0L, b.getTotalPrice() - paid);
        d.notes = b.getNotes();
        return d;
    }

    public BookingDtos.BookingCalendarItem toCalendar(Booking b) {
        Long paid = paymentRepo.sumByBooking(b.getId());
        BookingDtos.BookingCalendarItem c = new BookingDtos.BookingCalendarItem();
        c.id = b.getId();
        c.title = b.getCustomer().getFullName() + " • " + b.getRoom().getName();
        c.start = b.getStartDt();
        c.end = b.getEndDt();
        c.status = b.getStatus();
        c.customerName = b.getCustomer().getFullName();
        c.roomName = b.getRoom().getName();
        c.totalPrice = b.getTotalPrice();
        c.remainingAmount = Math.max(0L, b.getTotalPrice() - paid);
        return c;
    }
}
