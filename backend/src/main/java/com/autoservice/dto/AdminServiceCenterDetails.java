package com.autoservice.dto;

import java.util.List;

public record AdminServiceCenterDetails(AdminServiceCenterResponse serviceCenter,
                                        List<AdminUserResponse> users,
                                        List<ClientResponse> clients,
                                        List<VehicleResponse> vehicles,
                                        List<ServiceVisitResponse> visits,
                                        List<ReminderResponse> reminders) {
}
