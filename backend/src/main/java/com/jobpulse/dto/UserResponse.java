package com.jobpulse.dto;

import com.jobpulse.entity.User;
import com.jobpulse.entity.UserRole;

public record UserResponse(

        Long id,
        String name,
        String email,
        UserRole role

) {

    public static UserResponse fromEntity(User user) {

        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole()
        );
    }
}