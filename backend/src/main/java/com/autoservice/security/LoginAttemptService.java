package com.autoservice.security;

import com.autoservice.exception.TooManyAttemptsException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Ограничава неуспешните опити за вход по двойката email + IP.
 * Броячите са в паметта: нулират се при рестарт и не се споделят между няколко инстанции.
 */
@Component
public class LoginAttemptService {

    private record Attempts(int count, Instant lastFailure) {}

    private final Map<String, Attempts> failures = new ConcurrentHashMap<>();
    private final int maxAttempts;
    private final Duration lock;

    public LoginAttemptService(@Value("${app.security.login-max-attempts:5}") int maxAttempts,
                               @Value("${app.security.login-lock-minutes:15}") long lockMinutes) {
        this.maxAttempts = maxAttempts;
        this.lock = Duration.ofMinutes(lockMinutes);
    }

    public void assertAllowed(String key) {
        Attempts a = failures.get(key);
        if (a != null && !expired(a) && a.count() >= maxAttempts) {
            throw new TooManyAttemptsException();
        }
    }

    public void recordFailure(String key) {
        failures.values().removeIf(this::expired);
        failures.merge(key, new Attempts(1, Instant.now()),
                (old, fresh) -> new Attempts(old.count() + 1, fresh.lastFailure()));
    }

    public void reset(String key) {
        failures.remove(key);
    }

    private boolean expired(Attempts a) {
        return a.lastFailure().plus(lock).isBefore(Instant.now());
    }
}
