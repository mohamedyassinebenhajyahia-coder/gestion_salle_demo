package tn.demo.venue.services;

import org.springframework.stereotype.Service;
import tn.demo.venue.common.Enums.DashboardMode;
import tn.demo.venue.dto.DashboardDtos;
import tn.demo.venue.entities.Booking;
import tn.demo.venue.entities.Payment;
import tn.demo.venue.repos.BookingRepository;
import tn.demo.venue.repos.PaymentRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final BookingRepository bookingRepo;
    private final PaymentRepository paymentRepo;

    public DashboardService(BookingRepository bookingRepo, PaymentRepository paymentRepo) {
        this.bookingRepo = bookingRepo;
        this.paymentRepo = paymentRepo;
    }

    public DashboardDtos.Summary summary(Long roomId, int year, Integer month, DashboardMode mode) {
        LocalDateTime from = (month == null) ? LocalDate.of(year,1,1).atStartOfDay() : LocalDate.of(year, month, 1).atStartOfDay();
        LocalDateTime to = (month == null) ? LocalDate.of(year+1,1,1).atStartOfDay() : LocalDate.of(year, month, 1).plusMonths(1).atStartOfDay();

        List<Booking> bookings = bookingRepo.findInRange(roomId, from, to);
        long bookingsCount = bookings.size();

        long revenueBooked = bookings.stream().mapToLong(Booking::getTotalPrice).sum();

        // received: sum of payments in that period for bookings in range (simplified)
        // We'll count payments whose paidAt falls in period.
        long revenueReceived = paymentRepo.findAll().stream()
                .filter(p -> (roomId == null || p.getBooking().getRoom().getId().equals(roomId)))
                .filter(p -> !p.getPaidAt().isBefore(from) && p.getPaidAt().isBefore(to))
                .mapToLong(Payment::getAmount).sum();

        long unpaidTotal = bookings.stream().mapToLong(b -> {
            long paid = paymentRepo.sumByBooking(b.getId());
            return Math.max(0L, b.getTotalPrice() - paid);
        }).sum();

        // occupancy by days: unique days touched by bookings, divided by days in period
        double occupancyRate = computeOccupancyDays(bookings, from.toLocalDate(), to.toLocalDate());

        DashboardDtos.Summary s = new DashboardDtos.Summary();
        s.revenue = (mode == DashboardMode.RECEIVED) ? revenueReceived : revenueBooked;
        s.occupancyRate = occupancyRate;
        s.bookingsCount = bookingsCount;
        s.unpaidTotal = unpaidTotal;
        s.guaranteesToRefund = 0L;
        return s;
    }

    public List<DashboardDtos.MonthPoint> revenueByMonth(Long roomId, int year, DashboardMode mode) {
        List<DashboardDtos.MonthPoint> out = new ArrayList<>();
        for (int m=1; m<=12; m++) {
            LocalDateTime from = LocalDate.of(year,m,1).atStartOfDay();
            LocalDateTime to = from.plusMonths(1);
            List<Booking> bookings = bookingRepo.findInRange(roomId, from, to);

            long booked = bookings.stream().mapToLong(Booking::getTotalPrice).sum();
            long received = paymentRepo.findAll().stream()
                    .filter(p -> (roomId == null || p.getBooking().getRoom().getId().equals(roomId)))
                    .filter(p -> !p.getPaidAt().isBefore(from) && p.getPaidAt().isBefore(to))
                    .mapToLong(Payment::getAmount).sum();

            out.add(new DashboardDtos.MonthPoint(m, (mode==DashboardMode.RECEIVED)?received:booked, null));
        }
        return out;
    }

    public List<DashboardDtos.MonthPoint> occupancyByMonth(Long roomId, int year) {
        List<DashboardDtos.MonthPoint> out = new ArrayList<>();
        for (int m=1; m<=12; m++) {
            LocalDateTime from = LocalDate.of(year,m,1).atStartOfDay();
            LocalDateTime to = from.plusMonths(1);
            List<Booking> bookings = bookingRepo.findInRange(roomId, from, to);
            double rate = computeOccupancyDays(bookings, from.toLocalDate(), to.toLocalDate());
            out.add(new DashboardDtos.MonthPoint(m, 0L, rate));
        }
        return out;
    }

    private double computeOccupancyDays(List<Booking> bookings, LocalDate from, LocalDate to) {
        // [from, to) days
        if (!from.isBefore(to)) return 0.0;
        long totalDays = java.time.temporal.ChronoUnit.DAYS.between(from, to);
        if (totalDays <= 0) return 0.0;

        Set<LocalDate> occupied = new HashSet<>();
        for (Booking b : bookings) {
            LocalDate s = b.getStartDt().toLocalDate();
            LocalDate e = b.getEndDt().toLocalDate();
            // include days touched, clamp to range
            LocalDate cur = (s.isBefore(from) ? from : s);
            LocalDate end = (e.isAfter(to.minusDays(1)) ? to.minusDays(1) : e);
            while (!cur.isAfter(end)) {
                occupied.add(cur);
                cur = cur.plusDays(1);
            }
        }
        return occupied.size() / (double) totalDays;
    }
}
