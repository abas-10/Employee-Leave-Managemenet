package com.employeeleave.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class LeaveRequestResponse
{

    private Integer leaveRequestId;

    private Integer employeeId;

    private String employeeCode;

    private String employeeName;

    private Integer departmentId;

    private String departmentName;

    private Integer leaveTypeId;

    private String leaveTypeName;

    private LocalDate startDate;

    private LocalDate endDate;

    private Integer totalDays;

    private String reason;

    private String status;

    private LocalDate appliedDate;

    private LocalDate decisionDate;

    private String adminComment;

    private Integer reviewedByUserId;

    private String reviewedByName;

}
