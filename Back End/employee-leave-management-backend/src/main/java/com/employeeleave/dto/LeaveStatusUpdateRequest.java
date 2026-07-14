package com.employeeleave.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class LeaveStatusUpdateRequest
{

    @NotBlank(message = "Status is required")
    private String status;

    @Size(max = 500, message = "Admin Comment cannot exceed 500 characters")
    private String adminComment;

}
