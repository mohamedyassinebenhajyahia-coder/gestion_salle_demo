package tn.demo.venue.entities;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name="reminders")
public class ReminderLog {

    public enum Channel { WHATSAPP, SMS, EMAIL }
    public enum Template { CONFIRMATION, PAYMENT_REMINDER, D_MINUS_2 }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private Booking booking;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Channel channel;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Template template;

    @Column(nullable = false)
    private LocalDateTime sentAt = LocalDateTime.now();

    @Column(length = 2000)
    private String messagePreview;

    public ReminderLog() {}

    public ReminderLog(Booking booking, Channel channel, Template template, String messagePreview) {
        this.booking = booking;
        this.channel = channel;
        this.template = template;
        this.messagePreview = messagePreview;
    }

    public Long getId() { return id; }
    public Booking getBooking() { return booking; }
    public Channel getChannel() { return channel; }
    public Template getTemplate() { return template; }
    public LocalDateTime getSentAt() { return sentAt; }
    public String getMessagePreview() { return messagePreview; }
}
