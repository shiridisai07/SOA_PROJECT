package com.evcharging.apigateway.config;

import static org.springframework.cloud.gateway.server.mvc.filter.BeforeFilterFunctions.removeRequestHeader;
import static org.springframework.cloud.gateway.server.mvc.filter.BeforeFilterFunctions.uri;
import static org.springframework.cloud.gateway.server.mvc.handler.GatewayRouterFunctions.route;
import static org.springframework.cloud.gateway.server.mvc.handler.HandlerFunctions.http;
import static org.springframework.web.servlet.function.RequestPredicates.path;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.function.RouterFunction;
import org.springframework.web.servlet.function.ServerResponse;

@Configuration
public class GatewayRoutesConfig {

    @Value("${USER_SERVICE_URL:http://localhost:8081}")
    private String userServiceUrl = "http://localhost:8081";

    @Value("${STATION_SERVICE_URL:http://localhost:8082}")
    private String stationServiceUrl = "http://localhost:8082";

    @Value("${BOOKING_SERVICE_URL:http://localhost:8083}")
    private String bookingServiceUrl = "http://localhost:8083";

    @Value("${BILLING_SERVICE_URL:http://localhost:8084}")
    private String billingServiceUrl = "http://localhost:8084";

    @Value("${RESERVATION_SERVICE_URL:http://localhost:8085}")
    private String reservationServiceUrl = "http://localhost:8085";

    @Value("${FEEDBACK_SUPPORT_SERVICE_URL:http://localhost:8086}")
    private String feedbackSupportServiceUrl = "http://localhost:8086";

    @Bean
    public RouterFunction<ServerResponse> customGatewayRoutes() {
        return route("user-service")
                .route(path("/api/users/**"), http())
                .before(removeRequestHeader("Host"))
                .before(uri(userServiceUrl))
                .build()
                .and(route("station-service")
                        .route(path("/api/stations/**"), http())
                        .before(removeRequestHeader("Host"))
                        .before(uri(stationServiceUrl))
                        .build())
                .and(route("booking-service")
                        .route(path("/api/bookings/**"), http())
                        .before(removeRequestHeader("Host"))
                        .before(uri(bookingServiceUrl))
                        .build())
                .and(route("billing-service")
                        .route(path("/api/billing/**"), http())
                        .before(removeRequestHeader("Host"))
                        .before(uri(billingServiceUrl))
                        .build())
                .and(route("reservation-service")
                        .route(path("/api/reservations/**"), http())
                        .before(removeRequestHeader("Host"))
                        .before(uri(reservationServiceUrl))
                        .build())
                .and(route("feedback-support-service-feedback")
                        .route(path("/api/feedback/**"), http())
                        .before(removeRequestHeader("Host"))
                        .before(uri(feedbackSupportServiceUrl))
                        .build())
                .and(route("feedback-support-service-support")
                        .route(path("/api/support/**"), http())
                        .before(removeRequestHeader("Host"))
                        .before(uri(feedbackSupportServiceUrl))
                        .build());
    }
}
