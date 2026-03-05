package tn.demo.venue.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import tn.demo.venue.common.Enums.BookingStatus;
import tn.demo.venue.entities.Booking;
import tn.demo.venue.entities.Customer;
import tn.demo.venue.entities.Payment;
import tn.demo.venue.entities.Room;
import tn.demo.venue.common.Enums.PaymentMethod;
import tn.demo.venue.common.Enums.PaymentType;
import tn.demo.venue.repos.BookingRepository;
import tn.demo.venue.repos.CustomerRepository;
import tn.demo.venue.repos.PaymentRepository;
import tn.demo.venue.repos.RoomRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Configuration
public class DataInit {

    @Bean
    CommandLineRunner seed(RoomRepository roomRepo, CustomerRepository customerRepo, BookingRepository bookingRepo, PaymentRepository paymentRepo) {
        return args -> {
            Room a = roomRepo.save(new Room("Salle Top Happiness", "Lac 1", 420, 6000L, 800L));
            Room b = roomRepo.save(new Room("Salle Jasmin", "Lac 1", 350, 5200L, 700L));
            Room c = roomRepo.save(new Room("Petite salle", "Lac 1", 200, 4200L, 600L));

            Customer c1 = customerRepo.save(new Customer("Ben Ali", "22000000", "0XXXXXX", "ben@example.com"));
            Customer c2 = customerRepo.save(new Customer("Sarah M.", "55000000", "1XXXXXX", "sarah@example.com"));
            Customer c3 = customerRepo.save(new Customer("Ahmed K.", "99000000", "2XXXXXX", "ahmed@example.com"));

            int year = LocalDate.now().getYear();
            // Create some bookings across months
            List<Booking> bookings = List.of(
                    makeBooking(a, c1, year, 3, 12, 18, 2, 6500L, 800L, BookingStatus.CONFIRMED, "Mariage"),
                    makeBooking(a, c2, year, 3, 20, 19, 2, 7000L, 800L, BookingStatus.OPTION, "Fiançailles"),
                    makeBooking(b, c3, year, 2, 10, 18, 2, 5200L, 700L, BookingStatus.PAID, "Anniversaire"),
                    makeBooking(c, c1, year, 1, 25, 18, 2, 4200L, 600L, BookingStatus.CONFIRMED, "Soirée privée"),
                    makeBooking(b, c2, year, 5, 5, 18, 2, 5600L, 700L, BookingStatus.CONFIRMED, "Réception"),
                    makeBooking(a, c3, year, 7, 14, 18, 2, 6800L, 800L, BookingStatus.CONFIRMED, "Mariage")
            );
            bookings.forEach(bookingRepo::save);

            // Payments
            Booking paidBooking = bookingRepo.findAll().stream().filter(x -> x.getStatus()==BookingStatus.PAID).findFirst().orElseThrow();
            paymentRepo.save(makePayment(paidBooking, year, 2, 1, 2000L, PaymentType.DEPOSIT, PaymentMethod.CASH));
            paymentRepo.save(makePayment(paidBooking, year, 2, 8, 3200L, PaymentType.BALANCE, PaymentMethod.TRANSFER));

            Booking confirmed = bookingRepo.findAll().stream().filter(x -> x.getStatus()==BookingStatus.CONFIRMED).findFirst().orElseThrow();
            paymentRepo.save(makePayment(confirmed, year, 3, 1, 3000L, PaymentType.DEPOSIT, PaymentMethod.CASH));
        };
    }

    private Booking makeBooking(Room room, Customer customer, int year, int month, int day, int startHour, int endHourNextDay,
                                long total, long deposit, BookingStatus status, String notes) {
        Booking b = new Booking();
        b.setRoom(room);
        b.setCustomer(customer);
        LocalDateTime start = LocalDateTime.of(year, month, day, startHour, 0);
        LocalDateTime end = LocalDateTime.of(year, month, day, endHourNextDay, 0).plusDays(1);
        b.setStartDt(start);
        b.setEndDt(end);
        b.setTotalPrice(total);
        b.setDepositAmount(deposit);
        b.setStatus(status);
        b.setNotes(notes);
        return b;
    }

    private Payment makePayment(Booking booking, int year, int month, int day, long amount, PaymentType type, PaymentMethod method) {
        Payment p = new Payment();
        p.setBooking(booking);
        p.setPaidAt(LocalDateTime.of(year, month, day, 10, 0));
        p.setAmount(amount);
        p.setPaymentType(type);
        p.setMethod(method);
        p.setReference("");
        return p;
    }
}
