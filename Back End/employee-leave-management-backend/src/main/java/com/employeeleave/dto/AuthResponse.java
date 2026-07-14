package com.employeeleave.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AuthResponse
{

    private String token;

    private Integer userId;

    private String fullName;

    private String username;

    private String role;

}
