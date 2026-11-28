package com.evcharging.apigateway;

import static org.junit.jupiter.api.Assertions.assertNotNull;

import org.junit.jupiter.api.Test;
import org.springframework.web.servlet.function.RouterFunction;
import org.springframework.web.servlet.function.ServerResponse;

import com.evcharging.apigateway.config.GatewayRoutesConfig;

class GatewayRoutesConfigTest {

    @Test
    void customGatewayRoutes_createsRouterBeanSuccessfully() {
        GatewayRoutesConfig config = new GatewayRoutesConfig();
        RouterFunction<ServerResponse> routes = config.customGatewayRoutes();
        assertNotNull(routes);
    }
}
