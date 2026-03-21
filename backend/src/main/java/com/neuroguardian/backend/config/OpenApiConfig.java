package com.neuroguardian.backend.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.servers.Server;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
    info = @Info(
        title = "NeuroGuardian AI API",
        version = "1.0",
        description = "Predictive AI Mental Wellness Operating System API"
    ),
    servers = @Server(url = "http://localhost:8080", description = "Local Dev Server")
)
public class OpenApiConfig {
}
