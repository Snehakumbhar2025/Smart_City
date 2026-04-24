package com.smartcity.config;

import com.smartcity.model.Role;
import com.smartcity.model.User;
import com.smartcity.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.findByUsername("admin").isEmpty()) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@smartcity.local");
            admin.setPasswordHash(passwordEncoder.encode("admin123"));
            admin.setRole(Role.ADMIN);
            userRepository.save(admin);
            System.out.println("Default admin user created: admin / admin123");
        }

        if (userRepository.findByUsername("sneha").isEmpty()) {
            User sneha = new User();
            sneha.setUsername("sneha");
            sneha.setEmail("sneha@smartcity.local");
            sneha.setPasswordHash(passwordEncoder.encode("sneha"));
            sneha.setRole(Role.ADMIN);
            userRepository.save(sneha);
            System.out.println("Default sneha user created: sneha / sneha");
        }
    }
}
