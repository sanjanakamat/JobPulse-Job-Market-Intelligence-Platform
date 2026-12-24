package com.jobpulse.service;

import com.jobpulse.dto.UserProfileRequest;
import com.jobpulse.dto.UserProfileResponse;
import com.jobpulse.entity.User;
import com.jobpulse.entity.UserProfile;
import com.jobpulse.repository.UserRepository;
import com.jobpulse.repository.UserProfileRepository;
import com.jobpulse.util.SkillNormalizer;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class UserProfileService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;

    public UserProfileService(
            UserRepository userRepository,
            UserProfileRepository profileRepository) {

        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(Long userId) {

        findUser(userId);

        return profileRepository.findById(userId)
                .map(this::toResponse)
                .orElseGet(() ->
                        new UserProfileResponse(
                                null,
                                List.of(),
                                null
                        )
                );
    }

    @Transactional
    public UserProfileResponse updateProfile(
            Long userId,
            UserProfileRequest request) {

        User user = findUser(userId);

        UserProfile profile = profileRepository
                .findById(userId)
                .orElseGet(() -> {

                    UserProfile newProfile = new UserProfile();
                    newProfile.setUser(user);

                    return newProfile;
                });

        List<String> skills = request.skills()
                .stream()
                .map(SkillNormalizer::normalize)
                .distinct()
                .sorted()
                .toList();

        profile.setTargetRole(
                request.targetRole().strip()
        );

        profile.setSkillsJson(new ArrayList<>(skills));

        profile.setUpdatedAt(OffsetDateTime.now());

        UserProfile savedProfile =
                profileRepository.save(profile);

        return toResponse(savedProfile);
    }

    private User findUser(Long userId) {

        return userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"
                        )
                );
    }

    private UserProfileResponse toResponse(
            UserProfile profile) {

        return new UserProfileResponse(
                profile.getTargetRole(),
                List.copyOf(profile.getSkillsJson()),
                profile.getUpdatedAt()
        );
    }
}