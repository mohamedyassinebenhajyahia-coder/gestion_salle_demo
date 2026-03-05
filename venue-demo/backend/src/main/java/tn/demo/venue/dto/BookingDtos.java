package tn.demo.venue.dto;

import jakarta.validation.constraints.NotNull;
import tn.demo.venue.common.Enums.BookingStatus;

import java.time.LocalDateTime;

public class BookingDtos {

    public static class RoomMini {
        public Long id;
        public String name;
        public RoomMini(Long id, String name) { this.id = id; this.name = name; }
    }
    public static class CustomerMini {
        public Long id;
        public String fullName;
        public String phone;
        public CustomerMini(Long id, String fullName, String phone) { this.id = id; this.fullName = fullName; this.phone = phone; }
    }

    public static class BookingDetails {
        public Long id;
        public RoomMini room;
        public CustomerMini customer;
        public LocalDateTime start;
        public LocalDateTime end;
        public BookingStatus status;
        public Long totalPrice;
        public Long depositAmount;
        public Long paidAmount;
        public Long remainingAmount;
        public String notes;
    }

    public static class CreateOrUpdateBookingRequest {
        @NotNull public Long roomId;
        @NotNull public Long customerId;
        @NotNull public LocalDateTime start;
        @NotNull public LocalDateTime end;
        public BookingStatus status;
        public Long totalPrice;
        public Long depositAmount;
        public String notes;
    }

    public static class BookingCalendarItem {
        public Long id;
        public String title;
        public LocalDateTime start;
        public LocalDateTime end;
        public BookingStatus status;
        public String customerName;
        public String roomName;
        public Long totalPrice;
        public Long remainingAmount;
    }

    public static class PatchStatusRequest {
        @NotNull public BookingStatus status;
    }
}
