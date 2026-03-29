package com.neuroguardian.backend.user;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/profile")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getProfile(@AuthenticationPrincipal User user) {
        UserProfile profile = userService.getProfile(user.getId());
        return ResponseEntity.ok(toDto(profile, user));
    }

    @PutMapping
    public ResponseEntity<Map<String, Object>> updateProfile(
            @AuthenticationPrincipal User user,
            @RequestBody UserProfile profile
    ) {
        UserProfile updated = userService.updateProfile(user, profile);
        return ResponseEntity.ok(toDto(updated, user));
    }

    @PostMapping("/reset")
    public ResponseEntity<Map<String, String>> resetAccount(
            @AuthenticationPrincipal User userPrincipal,
            @RequestBody ResetRequest request
    ) {
        User user = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
                
        if (!request.isBiometricVerified() && (request.getPassword() == null || !passwordEncoder.matches(request.getPassword(), user.getPassword()))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Security verification failed. Please check your password.");
        }
        
        userService.resetUserData(user.getId());
        Map<String, String> response = new HashMap<>();
        response.put("message", "User data has been successfully reset.");
        return ResponseEntity.ok(response);
    }

    private Map<String, Object> toDto(UserProfile p, User user) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", p.getId());
        dto.put("email", user.getEmail());
        dto.put("name", p.getName());
        dto.put("ageRange", p.getAgeRange());
        dto.put("occupation", p.getOccupation());
        dto.put("sleepTargetHours", p.getSleepTargetHours());
        dto.put("stressTriggers", p.getStressTriggers());
        dto.put("preferredSupportStyle", p.getPreferredSupportStyle());
        dto.put("emergencyContact", p.getEmergencyContact());
        dto.put("privacyConsented", p.isPrivacyConsented());
        dto.put("pushNotificationsEnabled", p.isPushNotificationsEnabled());
        dto.put("notifDailyCheckIn", p.isNotifDailyCheckIn());
        dto.put("notifWellnessNudges", p.isNotifWellnessNudges());
        dto.put("notifBurnoutAlerts", p.isNotifBurnoutAlerts());
        dto.put("notifWeeklySummary", p.isNotifWeeklySummary());
        return dto;
    }
}
