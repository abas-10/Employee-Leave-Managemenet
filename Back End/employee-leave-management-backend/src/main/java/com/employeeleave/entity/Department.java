package com.employeeleave.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "departments")
@Getter
@Setter
public class Department
{

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "department_id")
    private Integer departmentId;

    @NotBlank(message = "Department Name is required")
    @Size(max = 100)
    @Column(name = "department_name", nullable = false, unique = true, length = 100)
    private String departmentName;

    @Size(max = 300)
    @Column(name = "description", length = 300)
    private String description;

}
