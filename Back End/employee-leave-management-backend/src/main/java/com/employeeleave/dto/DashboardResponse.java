package com.employeeleave.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DashboardResponse
{

    private long totalUsers;

    private long totalDepartments;

    private long totalEmployees;

    private long activeEmployees;

    private long totalLeaveTypes;

    private long pendingRequests;

    private long approvedRequests;

    private long rejectedRequests;

}
