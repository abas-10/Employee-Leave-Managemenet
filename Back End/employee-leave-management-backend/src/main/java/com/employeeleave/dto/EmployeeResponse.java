package com.employeeleave.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class EmployeeResponse
{

    private Integer employeeId;

    private String employeeCode;

    private String fullName;

    private String email;

    private String phone;

    private String jobTitle;

    private LocalDate hireDate;

    private Integer departmentId;

    private String departmentName;

    private Boolean isActive;

}
