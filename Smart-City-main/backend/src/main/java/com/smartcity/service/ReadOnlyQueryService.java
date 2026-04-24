package com.smartcity.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class ReadOnlyQueryService {

    private final JdbcTemplate jdbcTemplate;

    public ReadOnlyQueryService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Map<String, Object>> executeQuery(String sql) {
        // Basic Security Check: Only allow SELECT
        String normalizedSql = sql.trim().toUpperCase();
        if (!normalizedSql.startsWith("SELECT")) {
            throw new SecurityException("Only SELECT queries are allowed for security reasons.");
        }
        
        // Block destructive keywords even if in strings (basic protection)
        if (normalizedSql.contains("DROP") || normalizedSql.contains("DELETE") || 
            normalizedSql.contains("UPDATE") || normalizedSql.contains("INSERT") ||
            normalizedSql.contains("ALTER")) {
            throw new SecurityException("Destructive operations are strictly prohibited.");
        }

        return jdbcTemplate.queryForList(sql);
    }
}
