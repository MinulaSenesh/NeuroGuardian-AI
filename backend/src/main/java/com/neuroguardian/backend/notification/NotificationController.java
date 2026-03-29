package com.neuroguardian.backend.notification;

import com.neuroguardian.backend.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final DeviceTokenRepository deviceTokenRepository;

    @GetMapping
    public ResponseEntity<List<Notification>> getNotifications(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(notificationService.getUnreadNotifications(user.getId()));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable Long id) {
        notificationService.markAsRead(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/device-token")
    public ResponseEntity<Void> registerDeviceToken(
            @AuthenticationPrincipal User user,
            @RequestBody DeviceTokenRequest request) {
        
        deviceTokenRepository.findByToken(request.getToken())
            .ifPresentOrElse(
                t -> {
                    t.setUser(user);
                    t.setPlatform(request.getPlatform());
                    deviceTokenRepository.save(t);
                },
                () -> {
                    DeviceToken newToken = DeviceToken.builder()
                            .user(user)
                            .token(request.getToken())
                            .platform(request.getPlatform())
                            .build();
                    deviceTokenRepository.save(newToken);
                }
            );
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/device-token")
    public ResponseEntity<Void> unregisterDeviceToken(@RequestParam String token) {
        deviceTokenRepository.deleteByToken(token);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/device-token/all")
    public ResponseEntity<Void> unregisterAllDeviceTokens(@AuthenticationPrincipal User user) {
        deviceTokenRepository.deleteAllByUserId(user.getId());
        return ResponseEntity.ok().build();
    }
}
