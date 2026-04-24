package com.smartcity.service;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Service
public class EnvironmentService {

    private final java.util.Random random = new java.util.Random();
    private final org.springframework.messaging.simp.SimpMessagingTemplate messagingTemplate;

    public EnvironmentService(org.springframework.messaging.simp.SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @org.springframework.scheduling.annotation.Scheduled(fixedRate = 10000)
    public void broadcastEnvironmentStatus() {
        messagingTemplate.convertAndSend("/topic/environment-updates", getEnvironmentStatus());
    }

    public Map<String, Object> getEnvironmentStatus() {
        Map<String, Object> data = new HashMap<>();
        int aqi = 40 + random.nextInt(120);
        data.put("overall_aqi", aqi);
        data.put("pollution_level", aqi < 50 ? "Good" : (aqi < 100 ? "Moderate" : "Unhealthy"));
        data.put("main_pollutant", "PM2.5");
        return data;
    }

    public List<String> getAlerts() {
        if (random.nextInt(10) > 7) {
            return List.of("High PM2.5 in Z1", "Water pH dropping in Z3");
        }
        return List.of();
    }

    public Map<String, Object> getSustainabilityInsights(int totalVehicles) {
        double carbonEstimate = totalVehicles * 0.0035 + random.nextDouble() * 0.5;
        Map<String, Object> result = new HashMap<>();
        result.put("carbon_estimate_tons", carbonEstimate);
        result.put("top_recommendation", "Optimize Z" + (random.nextInt(5)+1) + " smart lighting");
        result.put("energy_savings_potential", (15 + random.nextInt(10)) + "%");
        result.put("sustainability_score", 75 + random.nextInt(20));
        return result;
    }
}
