package com.smartcity.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@RestController
@RequestMapping("/api/simulation")
@CrossOrigin(origins = "*")
public class SimulationController {

    private final SimpMessagingTemplate messagingTemplate;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${ai.service.url:http://localhost:8001}")
    private String aiServiceUrl;

    public SimulationController(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @PostMapping("/run")
    public ResponseEntity<?> runSimulation(@RequestBody Map<String, Object> request) {
        try {
            Object response = restTemplate.postForObject(
                    aiServiceUrl + "/ai/simulate",
                    request,
                    Object.class
            );

            // Broadcast results via WebSocket
            messagingTemplate.convertAndSend("/topic/simulation-results", response);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed to run simulation: " + e.getMessage());
        }
    }
}
