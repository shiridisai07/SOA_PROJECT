package com.evcharging.apigateway.config;

import static org.springframework.cloud.gateway.server.mvc.filter.BeforeFilterFunctions.uri;
import static org.springframework.cloud.gateway.server.mvc.handler.GatewayRouterFunctions.route;
import static org.springframework.cloud.gateway.server.mvc.handler.HandlerFunctions.http;
import static org.springframework.web.servlet.function.RequestPredicates.path;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.function.RouterFunction;
import org.springframework.web.servlet.function.ServerResponse;

@Configuration
public class GatewayRoutesConfig {

    @Bean
    public RouterFunction<ServerResponse> customGatewayRoutes() {
        return route("user-service")
                .route(path("/api/users/**"), http())
                .before(uri("http://localhost:8081"))
                .build()
                .and(route("station-service")
                        .route(path("/api/stations/**"), http())
                        .before(uri("http://localhost:8082"))
                        .build())
                .and(route("booking-service")
                        .route(path("/api/bookings/**"), http())
                        .before(uri("http://localhost:8083"))
                        .build())
                .and(route("billing-service")
                        .route(path("/api/billing/**"), http())
                        .before(uri("http://localhost:8084"))
                        .build())
                .and(route("reservation-service")
                        .route(path("/api/reservations/**"), http())
                        .before(uri("http://localhost:8085"))
                        .build())
                .and(route("feedback-support-service-feedback")
                        .route(path("/api/feedback/**"), http())
                        .before(uri("http://localhost:8086"))
                        .build())
                .and(route("feedback-support-service-support")
                        .route(path("/api/support/**"), http())
                        .before(uri("http://localhost:8086"))
                        .build());
    }
}
