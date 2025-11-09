package org.infra.genc.apigateway.filter;

import org.springframework.http.HttpMethod;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.function.Predicate;

@Component
public class RouteValidator {

        /**
         * Public endpoints that don't require JWT authentication
         * - Login endpoint
         * - Eureka dashboard
         * - Actuator health endpoints
         */
        public static final List<String> openApiEndpoints = List.of(
                        "/api/v1/auth/login", // Login endpoint (POST)
                        "/api/v1/auth", // All auth endpoints
                        "/eureka", // Eureka dashboard
                        "/actuator/health", // Health check
                        "/actuator/info", // Info endpoint
                        "/actuator/gateway" // Gateway routes endpoint
        );

        /**
         * Predicate to check if a request requires authentication
         * Returns true if the request is secured (requires JWT)
         * Returns false if the request is public (no JWT needed)
         * 
         * Special handling:
         * - POST /api/v1/users (registration) = PUBLIC
         * - GET /api/v1/users (list users) = SECURED
         */
        public Predicate<ServerHttpRequest> isSecured = request -> {
                String path = request.getURI().getPath();
                HttpMethod method = request.getMethod();

                // Special case: POST to /api/v1/users is registration (public)
                if (path.equals("/api/v1/users") && method == HttpMethod.POST) {
                        return false; // Not secured - allow registration
                }

                // Check if path matches any open endpoint
                boolean isOpen = openApiEndpoints
                                .stream()
                                .anyMatch(uri -> path.startsWith(uri) || path.contains(uri));

                return !isOpen; // Return true if NOT open (i.e., secured)
        };
}