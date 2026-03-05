package tn.demo.venue.controllers;

import org.springframework.core.io.FileSystemResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tn.demo.venue.entities.Booking;
import tn.demo.venue.entities.Document;
import tn.demo.venue.repos.BookingRepository;
import tn.demo.venue.repos.DocumentRepository;
import tn.demo.venue.services.PdfService;

import java.io.IOException;
import java.nio.file.Path;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class DocumentController {

    private final BookingRepository bookingRepo;
    private final DocumentRepository docRepo;
    private final PdfService pdfService;

    public DocumentController(BookingRepository bookingRepo, DocumentRepository docRepo, PdfService pdfService) {
        this.bookingRepo = bookingRepo;
        this.docRepo = docRepo;
        this.pdfService = pdfService;
    }

    @GetMapping("/bookings/{bookingId}/documents")
    public List<Document> list(@PathVariable Long bookingId) {
        return docRepo.findByBookingIdOrderByCreatedAtDesc(bookingId);
    }

    @PostMapping("/bookings/{bookingId}/documents/quote")
    public Document generateQuote(@PathVariable Long bookingId) throws IOException {
        Booking b = bookingRepo.findById(bookingId).orElseThrow();
        Path file = pdfService.generateQuote(b);
        return docRepo.save(new Document(b, Document.DocType.QUOTE, file.getFileName().toString()));
    }

    @PostMapping("/bookings/{bookingId}/documents/contract")
    public Document generateContract(@PathVariable Long bookingId) throws IOException {
        Booking b = bookingRepo.findById(bookingId).orElseThrow();
        Path file = pdfService.generateContract(b);
        return docRepo.save(new Document(b, Document.DocType.CONTRACT, file.getFileName().toString()));
    }

    @GetMapping("/documents/{documentId}/download")
    public ResponseEntity<FileSystemResource> download(@PathVariable Long documentId) {
        Document d = docRepo.findById(documentId).orElseThrow();
        Path file = Path.of("storage").resolve(d.getFileName());
        FileSystemResource res = new FileSystemResource(file);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + d.getFileName() + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(res);
    }
}
