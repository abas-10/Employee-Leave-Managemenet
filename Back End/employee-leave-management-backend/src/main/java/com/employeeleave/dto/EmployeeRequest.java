package com.employeeleave.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class EmployeeRequest
{

    @NotBlank(message = "Employee Code is required")
    private String employeeCode;

    @NotBlank(message = "Full Name is required")
    private String fullName;

    @NotBlank(message = "Email is required")
    @Email(message = "Email must be valid")
    private String email;

    private String phone;

    @NotBlank(message = "Job Title is required")
    private String jobTitle;

    @NotNull(message = "Hire Date is required")
    private LocalDate hireDate;

    @NotNull(message = "Department ID is required")
    private Integer departmentId;

    private Boolean isActive;

}
