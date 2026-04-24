package com.smartcity.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/emergency")
public class EmergencyController {

    private final SimpMessagingTemplate messagingTemplate;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${ai.service.url:http://localhost:8001}")
    private String aiServiceUrl;

    public EmergencyController(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @PostMapping("/dispatch")
    public ResponseEntity<?> dispatchAmbulance(@RequestBody Map<String, String> request) {
        String startPoint = request.getOrDefault("start_point", "hospital_alpha");
        String endPoint = request.getOrDefault("end_point", "city_hall");

        // 1. Call AI Service for optimal route
        Map<String, String> aiRequest = new HashMap<>();
        aiRequest.put("start_point", startPoint);
        aiRequest.put("end_point", endPoint);

        try {
            Object routeResponse = restTemplate.postForObject(
                    aiServiceUrl + "/ai/emergency-route",
                    aiRequest,
                    Object.class
            );

            // 2. Broadcast to Frontend via WebSocket
            messagingTemplate.convertAndSend("/topic/emergency-dispatch", routeResponse);

            return ResponseEntity.ok(routeResponse);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed to reach AI service: " + e.getMessage());
        }
    }
}
