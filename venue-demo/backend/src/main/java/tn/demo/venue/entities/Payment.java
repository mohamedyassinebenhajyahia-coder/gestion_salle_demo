package tn.demo.venue.entities;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import tn.demo.venue.common.Enums.PaymentMethod;
import tn.demo.venue.common.Enums.PaymentType;

import java.time.LocalDateTime;

@Entity
@Table(name="payments")
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private Booking booking;

    @NotNull
    @Column(nullable = false)
    private LocalDateTime paidAt = LocalDateTime.now();

    @NotNull
    @Column(nullable = false)
    private Long amount = 0L;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentMethod method = PaymentMethod.CASH;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentType paymentType = PaymentType.DEPOSIT;

    private String reference;

    public Payment() {}

    public Long getId() { return id; }
    public Booking getBooking() { return booking; }
    public void setBooking(Booking booking) { this.booking = booking; }
    public LocalDateTime getPaidAt() { return paidAt; }
    public void setPaidAt(LocalDateTime paidAt) { this.paidAt = paidAt; }
    public Long getAmount() { return amount; }
    public void setAmount(Long amount) { this.amount = amount; }
    public PaymentMethod getMethod() { return method; }
    public void setMethod(PaymentMethod method) { this.method = method; }
    public PaymentType getPaymentType() { return paymentType; }
    public void setPaymentType(PaymentType paymentType) { this.paymentType = paymentType; }
    public String getReference() { return reference; }
    public void setReference(String reference) { this.reference = reference; }
}
