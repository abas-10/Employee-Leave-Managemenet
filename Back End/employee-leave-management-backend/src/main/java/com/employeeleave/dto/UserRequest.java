package com.employeeleave.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserRequest
{

    @NotBlank(message = "Full Name is required")
    private String fullName;

    @NotBlank(message = "Username is required")
    private String username;

    @Size(min = 4, message = "Password must contain at least 4 characters")
    private String password;

    @NotBlank(message = "Role is required")
    private String role;

}
