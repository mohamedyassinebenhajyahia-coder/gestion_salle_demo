package tn.demo.venue.repos;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.demo.venue.entities.Document;

import java.util.List;

public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByBookingIdOrderByCreatedAtDesc(Long bookingId);
}
