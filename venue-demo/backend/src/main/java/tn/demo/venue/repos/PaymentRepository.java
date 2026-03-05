package tn.demo.venue.repos;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tn.demo.venue.entities.Payment;

import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByBookingIdOrderByPaidAtAsc(Long bookingId);

    @Query("select coalesce(sum(p.amount),0) from Payment p where p.booking.id = :bookingId")
    Long sumByBooking(@Param("bookingId") Long bookingId);
}
