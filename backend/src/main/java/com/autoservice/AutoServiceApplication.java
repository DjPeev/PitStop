package com.autoservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class AutoServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(AutoServiceApplication.class, args);
    }
}
