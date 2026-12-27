package com.smartfix.dto.auth;

import com.smartfix.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AuthResponse {

    private String token;
    private String tokenType;

    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private Role role;
}
