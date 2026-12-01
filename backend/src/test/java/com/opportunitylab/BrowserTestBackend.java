package com.opportunitylab;

import java.io.IOException;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import org.springframework.context.ApplicationListener;

public class BrowserTestBackend {
    public static void main(String[] args) {
        // The Playwright worker owns stdin. An abrupt worker exit closes the pipe.
        Thread.ofPlatform().daemon().name("browser-test-parent").start(() -> {
            try {
                while (System.in.read() != -1) {
                    // The worker keeps the pipe open without sending data.
                }
            } catch (IOException ignored) {
                // A broken pipe means the worker is gone as well.
            }
            Runtime.getRuntime().halt(0);
        });

        var application = new SpringApplication(OpportunityLabApplication.class);
        application.addListeners((ApplicationListener<ApplicationReadyEvent>) event -> {
            var context = (WebServerApplicationContext) event.getApplicationContext();
            System.out.println("OPPORTUNITY_LAB_TEST_PORT=" + context.getWebServer().getPort());
        });
        application.run(args);
    }
}
