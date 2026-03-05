package tn.demo.venue.common;

public class Enums {
    public enum BookingStatus { OPTION, CONFIRMED, PAID, CANCELLED }
    public enum PaymentType { DEPOSIT, BALANCE, DEPOSIT_GUARANTEE, REFUND_GUARANTEE }
    public enum PaymentMethod { CASH, TRANSFER, CHECK, CARD }
    public enum DashboardMode { RECEIVED, BOOKED }
}
