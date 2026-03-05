package tn.demo.venue.dto;

import jakarta.validation.constraints.NotNull;
import tn.demo.venue.common.Enums.PaymentMethod;
import tn.demo.venue.common.Enums.PaymentType;

import java.time.LocalDateTime;

public class PaymentDtos {
    public static class PaymentView {
        public Long id;
        public LocalDateTime paidAt;
        public Long amount;
        public PaymentMethod method;
        public PaymentType paymentType;
        public String reference;
    }

    public static class CreatePaymentRequest {
        @NotNull public LocalDateTime paidAt;
        @NotNull public Long amount;
        @NotNull public PaymentMethod method;
        @NotNull public PaymentType paymentType;
        public String reference;
    }
}
