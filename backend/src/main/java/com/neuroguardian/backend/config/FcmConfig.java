package com.neuroguardian.backend.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import javax.annotation.PostConstruct;
import java.io.ByteArrayInputStream;
import java.io.FileInputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.Base64;

@Slf4j
@Configuration
public class FcmConfig {

    @Value("${app.firebase.credentials-path}")
    private String credentialsPath;

    @PostConstruct
    public void initialize() {
        if (!FirebaseApp.getApps().isEmpty()) {
            log.info("Firebase already initialized, skipping.");
            return;
        }

        try {
            InputStream credentialsStream = resolveCredentials();
            if (credentialsStream == null) {
                log.warn("No Firebase credentials available. Push notifications will not work.");
                return;
            }

            FirebaseOptions options = FirebaseOptions.builder()
                    .setCredentials(GoogleCredentials.fromStream(credentialsStream))
                    .build();

            FirebaseApp.initializeApp(options);
            log.info("Firebase Application has been initialized successfully.");
        } catch (Exception e) {
            log.error("Error initializing Firebase: {}", e.getMessage());
        }
    }

    /**
     * Resolves Firebase credentials in this priority order:
     * 1. FIREBASE_CREDENTIALS_JSON env var (raw JSON string — works on Azure App Service)
     * 2. FIREBASE_CREDENTIALS_BASE64 env var (Base64-encoded JSON — alternative for Azure)
     * 3. Local file at the configured credentials-path (for local development)
     */
    private InputStream resolveCredentials() {
        // 1. Try raw JSON from env var (Azure App Service Configuration)
        String jsonEnv = System.getenv("FIREBASE_CREDENTIALS_JSON");
        if (jsonEnv != null && !jsonEnv.isBlank()) {
            log.info("Loading Firebase credentials from FIREBASE_CREDENTIALS_JSON env var.");
            return new ByteArrayInputStream(jsonEnv.getBytes(StandardCharsets.UTF_8));
        }

        // 2. Try Base64-encoded JSON from env var
        String base64Env = System.getenv("FIREBASE_CREDENTIALS_BASE64");
        if (base64Env != null && !base64Env.isBlank()) {
            log.info("Loading Firebase credentials from FIREBASE_CREDENTIALS_BASE64 env var.");
            byte[] decoded = Base64.getDecoder().decode(base64Env);
            return new ByteArrayInputStream(decoded);
        }

        // 3. Fall back to local file (for development)
        try {
            if (Files.exists(Paths.get(credentialsPath))) {
                log.info("Loading Firebase credentials from file: {}", credentialsPath);
                return new FileInputStream(credentialsPath);
            } else {
                log.warn("Firebase credentials file not found at: {}", credentialsPath);
            }
        } catch (Exception e) {
            log.warn("Failed to read Firebase credentials file: {}", e.getMessage());
        }

        return null;
    }
}
