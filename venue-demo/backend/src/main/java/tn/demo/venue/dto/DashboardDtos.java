package tn.demo.venue.dto;

public class DashboardDtos {
    public static class Summary {
        public Long revenue;
        public Double occupancyRate;
        public Long bookingsCount;
        public Long unpaidTotal;
        public Long guaranteesToRefund;
    }

    public static class MonthPoint {
        public int month; // 1..12
        public Long value;
        public Double rate;
        public MonthPoint(int month, Long value, Double rate) {
            this.month = month;
            this.value = value;
            this.rate = rate;
        }
    }
}
