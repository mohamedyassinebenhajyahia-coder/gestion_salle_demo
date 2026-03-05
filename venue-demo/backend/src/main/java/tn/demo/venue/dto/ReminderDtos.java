package tn.demo.venue.dto;

import jakarta.validation.constraints.NotNull;
import tn.demo.venue.entities.ReminderLog;

public class ReminderDtos {
    public static class SendReminderRequest {
        @NotNull public ReminderLog.Template template;
        @NotNull public ReminderLog.Channel channel;
    }
}
