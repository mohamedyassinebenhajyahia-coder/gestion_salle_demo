package tn.demo.venue.repos;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.demo.venue.entities.ReminderLog;

import java.util.List;

public interface ReminderLogRepository extends JpaRepository<ReminderLog, Long> {
    List<ReminderLog> findByBookingIdOrderBySentAtDesc(Long bookingId);
}
