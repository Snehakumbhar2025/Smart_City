package com.smartcity.controller;

import com.smartcity.service.ReadOnlyQueryService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "*")
public class ChatController {

    private final ReadOnlyQueryService queryService;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${ai.service.url:http://localhost:8001}")
    private String aiServiceUrl;

    public ChatController(ReadOnlyQueryService queryService) {
        this.queryService = queryService;
    }

    @PostMapping("/ask")
    public ResponseEntity<?> askCityPulse(@RequestBody Map<String, String> request) {
        String question = request.get("question");
        
        try {
            // 1. Get SQL from AI Service
            Map<String, String> queryReq = new HashMap<>();
            queryReq.put("question", question);
            
            Map<String, Object> aiResponse = restTemplate.postForObject(
                    aiServiceUrl + "/ai/chat/query",
                    queryReq,
                    Map.class
            );

            String sql = (String) aiResponse.get("sql");
            String explanation = (String) aiResponse.get("explanation");

            if (sql == null) {
                return ResponseEntity.ok(Map.of("answer", "I'm sorry, I couldn't understand that. " + aiResponse.get("error")));
            }

            // 2. Execute SQL
            List<Map<String, Object>> data = queryService.executeQuery(sql);

            // 3. Get Summary from AI Service
            Map<String, Object> summaryReq = new HashMap<>();
            summaryReq.put("question", question);
            summaryReq.put("results", data);

            Map<String, Object> summaryResponse = restTemplate.postForObject(
                    aiServiceUrl + "/ai/chat/summarize",
                    summaryReq,
                    Map.class
            );

            // 4. Return Everything
            Map<String, Object> result = new HashMap<>();
            result.put("answer", summaryResponse.get("summary"));
            result.put("data", data);
            result.put("sql", sql);
            result.put("explanation", explanation);

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }
}
