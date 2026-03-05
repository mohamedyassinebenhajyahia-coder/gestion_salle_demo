package tn.demo.venue.controllers;

import org.springframework.web.bind.annotation.*;
import tn.demo.venue.common.Enums.DashboardMode;
import tn.demo.venue.dto.DashboardDtos;
import tn.demo.venue.services.DashboardService;

import java.util.List;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    public DashboardDtos.Summary summary(@RequestParam(required = false) Long roomId,
                                        @RequestParam int year,
                                        @RequestParam(required = false) Integer month,
                                        @RequestParam DashboardMode mode) {
        return dashboardService.summary(roomId, year, month, mode);
    }

    @GetMapping("/revenue-by-month")
    public List<DashboardDtos.MonthPoint> revenueByMonth(@RequestParam(required = false) Long roomId,
                                                        @RequestParam int year,
                                                        @RequestParam DashboardMode mode) {
        return dashboardService.revenueByMonth(roomId, year, mode);
    }

    @GetMapping("/occupancy-by-month")
    public List<DashboardDtos.MonthPoint> occupancyByMonth(@RequestParam(required = false) Long roomId,
                                                          @RequestParam int year) {
        return dashboardService.occupancyByMonth(roomId, year);
    }
}
