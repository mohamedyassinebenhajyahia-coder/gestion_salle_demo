package tn.demo.venue.entities;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name="documents")
@JsonIgnoreProperties({"hibernateLazyInitializer","handler"})
public class Document {

    public enum DocType { QUOTE, CONTRACT }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private Booking booking;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DocType docType;

    @Column(nullable = false)
    private String fileName;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Document() {}

    public Document(Booking booking, DocType docType, String fileName) {
        this.booking = booking;
        this.docType = docType;
        this.fileName = fileName;
    }

    public Long getId() { return id; }
    public Booking getBooking() { return booking; }
    public DocType getDocType() { return docType; }
    public String getFileName() { return fileName; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
