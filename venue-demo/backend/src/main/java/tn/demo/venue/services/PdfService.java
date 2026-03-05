package tn.demo.venue.services;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.springframework.stereotype.Service;
import tn.demo.venue.entities.Booking;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;


@Service
public class PdfService {

    private final Path storageDir = Path.of("storage");

    public PdfService() throws IOException {
        Files.createDirectories(storageDir);
    }

    public Path generateQuote(Booking b) throws IOException {
        return generateSimplePdf(b, "DEVIS", "quote");
    }

    public Path generateContract(Booking b) throws IOException {
        return generateSimplePdf(b, "CONTRAT", "contract");
    }

    private Path generateSimplePdf(Booking b, String title, String prefix) throws IOException {
        String safe = b.getId() + "_" + prefix + ".pdf";
        Path out = storageDir.resolve(safe);

        DateTimeFormatter fmtDate = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        DateTimeFormatter fmtTime = DateTimeFormatter.ofPattern("HH:mm");

        String roomName = b.getRoom() != null ? b.getRoom().getName() : "";
        String customerName = b.getCustomer() != null ? b.getCustomer().getFullName() : "";
        String customerPhone = (b.getCustomer() != null && b.getCustomer().getPhone() != null) ? b.getCustomer().getPhone() : "";
        String customerCin = (b.getCustomer() != null && b.getCustomer().getCin() != null) ? b.getCustomer().getCin() : "";
        String customerEmail = (b.getCustomer() != null && b.getCustomer().getEmail() != null) ? b.getCustomer().getEmail() : "";
        String notes = b.getNotes() == null ? "" : b.getNotes();

        String dateReservation = b.getStartDt().format(fmtDate);
        String horaire = b.getStartDt().format(fmtTime) + " → " + b.getEndDt().format(fmtTime);
        // cas 21h → 01h (lendemain)
        if (!b.getStartDt().toLocalDate().equals(b.getEndDt().toLocalDate())) {
            horaire += " (lendemain)";
        }

        double total = b.getTotalPrice() != null ? b.getTotalPrice().doubleValue() : 0d;
        double deposit = b.getDepositAmount() != null ? b.getDepositAmount().doubleValue() : 0d;
        double remaining = Math.max(0d, total - deposit);

        try (PDDocument doc = new PDDocument()) {
            PDPage page = new PDPage(PDRectangle.A4);
            doc.addPage(page);
            PDImageXObject logo;

            try (InputStream logoStream = getClass().getResourceAsStream("/logo.png")) {
                if (logoStream == null) {
                    throw new IOException("Logo introuvable: /logo.png");
                }
                logo = PDImageXObject.createFromByteArray(doc, logoStream.readAllBytes(), "logo");
            }
            PDFont fontReg;
            PDFont fontBold;

            try (InputStream is = getClass().getResourceAsStream("/fonts/arial.ttf")) {
                if (is == null) {
                    throw new IOException("Police introuvable: /fonts/arial.ttf");
                }
                fontReg = PDType0Font.load(doc, is);
            }
            // Pour la démo: on utilise la même police pour bold
            fontBold = fontReg;
            float margin = 56;               // ~2cm
            float pageW = page.getMediaBox().getWidth();
            float pageH = page.getMediaBox().getHeight();
            float contentW = pageW - 2 * margin;



            try (PDPageContentStream cs = new PDPageContentStream(doc, page)) {
                // ===== Logo =====
                cs.drawImage(logo, margin, pageH - 90, 120, 60);

                // ===== Header =====
                drawCentered(cs, fontBold, 18, pageW / 2, pageH - 70, title);
                drawCentered(cs, fontReg, 10, pageW / 2, pageH - 90, "Salle des fêtes • Document généré automatiquement");

                // Ligne séparatrice
                drawLine(cs, margin, pageH - 105, pageW - margin, pageH - 105);

                float y = pageH - 130;

                // ===== Section 1: Parties =====
                y = drawSectionBox(cs, fontBold, fontReg, margin, y, contentW, 95,
                        "1) Parties",
                        new String[]{
                                "Propriétaire / Salle : ________________________________",
                                "Client : " + safeText(customerName),
                                "Téléphone : " + safeText(customerPhone) + "   CIN : " + safeText(customerCin),
                                "Email : " + safeText(customerEmail)
                        });

                y -= 14;

                // ===== Section 2: Réservation =====
                y = drawSectionBox(cs, fontBold, fontReg, margin, y, contentW, 95,
                        "2) Réservation",
                        new String[]{
                                "Réservation N° : " + b.getId(),
                                "Salle : " + safeText(roomName),
                                "Date : " + dateReservation,
                                "Horaire : " + horaire
                        });

                y -= 14;

                // ===== Section 3: Paiement =====
                y = drawSectionBox(cs, fontBold, fontReg, margin, y, contentW, 85,
                        "3) Paiement",
                        new String[]{
                                "Montant total : " + formatMoney(total) + " TND",
                                "Avance / Caution : " + formatMoney(deposit) + " TND",
                                "Reste à payer : " + formatMoney(remaining) + " TND"
                        });

                y -= 14;

                // ===== Section 4: Conditions =====
                y = drawSectionBox(cs, fontBold, fontReg, margin, y, contentW, 125,
                        "4) Conditions",
                        new String[]{
                                "• Le client s'engage à respecter les horaires et le règlement intérieur.",
                                "• Toute dégradation du matériel ou du local est à la charge du client.",
                                "• L'avance versée n'est pas remboursable en cas d'annulation tardive.",
                                "• La salle doit être rendue propre à la fin de la période de location."
                        });

                y -= 10;

                // ===== Notes (optionnel) =====
                if (!notes.isBlank()) {
                    y = drawSectionBox(cs, fontBold, fontReg, margin, y, contentW, 55,
                            "Notes",
                            new String[]{
                                    truncate(notes, 160)
                            });
                    y -= 10;
                }

                // ===== Signatures =====
                float sigTop = Math.max(120, y - 10);
                drawLine(cs, margin, sigTop, pageW - margin, sigTop);

                drawText(cs, fontReg, 10, margin, sigTop - 20, "Fait le : " + LocalDate.now().format(fmtDate));
                float sigY = sigTop - 40;

// propriétaire à gauche
                drawText(cs, fontReg, 10, margin, sigY, "Signature du propriétaire :");
                drawLine(cs, margin, sigY - 12, margin + 220, sigY - 12);

// client à droite
                float rightX = pageW - margin - 220;
                drawText(cs, fontReg, 10, rightX, sigY, "Signature du client :");
                drawLine(cs, rightX, sigY - 12, rightX + 220, sigY - 12);
                // Footer
                drawCentered(cs, fontReg, 8, pageW / 2, 40, "Demo • Contrat de location • " + safe);
            }

            doc.save(out.toFile());
        }

        return out;
    }



    // PDFBox 3 imports nécessaires en haut :
/*
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import java.time.LocalDate;
*/

    private static String safeText(String s) {
        return s == null ? "" : s;
    }

    private static String truncate(String s, int max) {
        if (s == null) return "";
        if (s.length() <= max) return s;
        return s.substring(0, max - 3) + "...";
    }

    private static String formatMoney(double v) {
        // format simple (TND)
        return String.format(java.util.Locale.US, "%.0f", v);
    }

    private static void drawLine(PDPageContentStream cs, float x1, float y1, float x2, float y2) throws IOException {
        cs.moveTo(x1, y1);
        cs.lineTo(x2, y2);
        cs.stroke();
    }

    private static void drawText(PDPageContentStream cs, PDFont font, int size, float x, float y, String text) throws IOException {
        cs.beginText();
        cs.setFont(font, size);
        cs.newLineAtOffset(x, y);
        cs.showText(text);
        cs.endText();
    }

    private static void drawCentered(PDPageContentStream cs, PDFont font, int size, float centerX, float y, String text) throws IOException {
        float w = font.getStringWidth(text) / 1000f * size;
        float x = centerX - (w / 2f);
        drawText(cs, font, size, x, y, text);
    }

    private static float drawSectionBox(
            PDPageContentStream cs,
            PDFont fontBold,
            PDFont fontReg,
            float x,
            float topY,
            float w,
            float h,
            String header,
            String[] lines
    ) throws IOException {

        float y = topY;

        cs.addRect(x, y - h, w, h);
        cs.stroke();

        drawText(cs, fontBold, 12, x + 10, y - 18, header);

        float lineY = y - 38;
        for (String line : lines) {
            drawText(cs, fontReg, 10, x + 12, lineY, safeText(line));
            lineY -= 14;
        }

        return y - h;
    }
}
