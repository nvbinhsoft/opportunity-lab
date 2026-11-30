package com.opportunitylab;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class HealthControllerTests {
    @Test
    void reportsBackendAsUp() {
        var response = new HealthController().health();
        assertEquals("UP", response.get("status"));
        assertEquals("opportunity-lab", response.get("service"));
    }
}
