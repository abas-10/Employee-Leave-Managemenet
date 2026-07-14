package com.employeeleave.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "leave_types")
@Getter
@Setter
public class LeaveType
{

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "leave_type_id")
    private Integer leaveTypeId;

    @NotBlank(message = "Leave Type Name is required")
    @Size(max = 100)
    @Column(name = "leave_type_name", nullable = false, unique = true, length = 100)
    private String leaveTypeName;

    @Min(value = 1, message = "Maximum Days must be at least 1")
    @Column(name = "maximum_days", nullable = false)
    private Integer maximumDays;

    @Size(max = 300)
    @Column(name = "description", length = 300)
    private String description;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

}
