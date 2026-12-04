package com.autoservice;

import com.autoservice.config.JwtUtil;
import com.autoservice.entity.Reminder;
import com.autoservice.entity.User;
import com.autoservice.repository.UserRepository;
import com.autoservice.repository.ReminderRepository;
import com.autoservice.service.ReminderService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:test;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "app.jwt.secret=test-only-secret-test-only-secret-test-only-secret",
        "app.dev-data.enabled=false"
})
@AutoConfigureMockMvc
class ApiSecurityTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired ReminderRepository reminders;
    @Autowired ReminderService reminderService;
    @Autowired UserRepository users;
    @Autowired JwtUtil jwtUtil;

    private record Result(int status, String body) {}

    private Result call(MockHttpServletRequestBuilder req, String token, Object body) throws Exception {
        if (token != null) req.header("Authorization", "Bearer " + token);
        if (body != null) req.contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(body));
        var res = mvc.perform(req).andReturn().getResponse();
        String text = res.getContentAsString(java.nio.charset.StandardCharsets.UTF_8);
        assertFalse(text.contains("$2a$"), "хеш на парола в отговор: " + text);
        if (res.getStatus() < 300) assertFalse(text.contains("\"password\""), text);
        return new Result(res.getStatus(), text);
    }

    private long id(Result r) throws Exception {
        assertEquals(200, r.status(), r.body());
        return json.readTree(r.body()).get("id").asLong();
    }

    private Map<String, Object> registration(String email, String password) {
        return Map.of("serviceCenterName", "S", "email", email, "password", password, "fullName", "F");
    }

    private String register() throws Exception {
        Result r = call(post("/api/auth/register"), null,
                registration(UUID.randomUUID() + "@example.test", "test-pass-123"));
        assertEquals(200, r.status(), r.body());
        return json.readTree(r.body()).get("token").asText();
    }

    private long client(String token) throws Exception {
        return id(call(post("/api/clients"), token, Map.of("name", "Ivan", "phone", "0888")));
    }

    private long vehicle(String token, long clientId) throws Exception {
        return id(call(post("/api/vehicles"), token,
                Map.of("clientId", clientId, "plateNumber", "CA1", "make", "VW", "model", "Golf")));
    }

    private void visit(String token, long vehicleId, LocalDate next) throws Exception {
        id(call(post("/api/service-visits"), token, Map.of("vehicleId", vehicleId,
                "visitDate", LocalDate.now().toString(), "nextServiceDate", next.toString())));
    }

    @Test
    void otherServiceCenterSeesNothing() throws Exception {
        String a = register(), b = register();
        long clientId = client(a);
        long vehicleId = vehicle(a, clientId);
        visit(a, vehicleId, LocalDate.now().plusDays(2));

        assertEquals("[]", call(get("/api/vehicles?clientId=" + clientId), b, null).body());
        assertEquals("[]", call(get("/api/service-visits?vehicleId=" + vehicleId), b, null).body());
        assertEquals("[]", call(get("/api/clients"), b, null).body());
        assertEquals(403, call(delete("/api/clients/" + clientId), b, null).status());

        assertTrue(call(get("/api/vehicles?clientId=" + clientId), a, null).body().contains("CA1"));
        assertTrue(call(get("/api/service-visits?vehicleId=" + vehicleId), a, null).body().contains("CA1"));
        assertEquals(200, call(get("/api/clients"), a, null).status());
        assertEquals(200, call(get("/api/vehicles"), a, null).status());
        assertEquals(200, call(get("/api/service-visits"), a, null).status());
        assertEquals(200, call(get("/api/dashboard"), a, null).status());
    }

    @Test
    void clientAndVehicleWithHistoryCanBeDeleted() throws Exception {
        String a = register();
        long clientId = client(a);
        long first = vehicle(a, clientId);
        long second = vehicle(a, clientId);
        visit(a, first, LocalDate.now().plusDays(10));
        visit(a, second, LocalDate.now().plusDays(10));

        assertEquals(204, call(delete("/api/vehicles/" + first), a, null).status());
        assertEquals(204, call(delete("/api/clients/" + clientId), a, null).status());
        assertEquals("[]", call(get("/api/vehicles"), a, null).body());
    }

    @Test
    void missedReminderIsStillProcessedAndLaterVisitCounts() throws Exception {
        String a = register();
        long vehicleId = vehicle(a, client(a));
        visit(a, vehicleId, LocalDate.now().plusDays(1)); // не е нито днес, нито точно след 3 дни

        reminderService.generateAndProcessDailyReminders();
        Reminder r = reminders.findAll().stream()
                .filter(x -> x.getDueDate().equals(LocalDate.now().plusDays(1))).findFirst().orElseThrow();
        assertNotEquals(Reminder.ReminderStatus.PENDING, r.getStatus());

        r.setStatus(Reminder.ReminderStatus.OVERDUE);
        reminders.save(r);
        visit(a, vehicleId, LocalDate.now().plusDays(200));
        assertTrue(reminders.findById(r.getId()).orElseThrow().getResultedInVisit());
    }

    @Test
    void onlyAdminListsAllServiceCenters() throws Exception {
        String owner = register();
        assertEquals(401, call(get("/api/admin/service-centers"), null, null).status());
        assertEquals(403, call(get("/api/admin/service-centers"), owner, null).status());

        String email = UUID.randomUUID() + "@example.test";
        call(post("/api/auth/register"), null, registration(email, "test-pass-123"));
        var user = users.findByEmail(email).orElseThrow();
        user.setRole(User.Role.ADMIN);
        users.save(user);
        String admin = jwtUtil.generateToken(email);

        Result r = call(get("/api/admin/service-centers"), admin, null);
        assertEquals(200, r.status(), r.body());
        assertTrue(json.readTree(r.body()).size() >= 2);

        long clientId = client(owner);
        long vehicleId = vehicle(owner, clientId);
        visit(owner, vehicleId, LocalDate.now().plusDays(30));
        long centerId = users.findByEmail(jwtUtil.extractEmail(owner)).orElseThrow().getServiceCenter().getId();
        String url = "/api/admin/service-centers/" + centerId;

        assertEquals(401, call(get(url), null, null).status());
        assertEquals(403, call(get(url), owner, null).status());
        Result d = call(get(url), admin, null);
        assertEquals(200, d.status(), d.body());
        var tree = json.readTree(d.body());
        assertEquals(1, tree.get("users").size());
        assertEquals(clientId, tree.get("clients").get(0).get("id").asLong());
        assertEquals("CA1", tree.get("vehicles").get(0).get("plateNumber").asText());
        assertEquals(1, tree.get("visits").size());
        assertEquals("CA1", tree.get("reminders").get(0).get("plateNumber").asText());

        assertEquals("ADMIN", json.readTree(call(get("/api/me"), admin, null).body()).get("role").asText());
        assertEquals("OWNER", json.readTree(call(get("/api/me"), owner, null).body()).get("role").asText());
        assertEquals(401, call(get("/api/me"), null, null).status());
    }

    @Test
    void badOrMissingTokenGives401() throws Exception {
        assertEquals(401, call(get("/api/clients"), null, null).status());
        assertEquals(401, call(get("/api/clients"), "abc.def.ghi", null).status());
    }

    @Test
    void shortPasswordRejected() throws Exception {
        assertEquals(400, call(post("/api/auth/register"), null, registration("s@example.test", "x")).status());
    }

    @Test
    void repeatedFailedLoginsAreBlocked() throws Exception {
        var creds = Map.of("email", "nobody@example.test", "password", "wrong-password");
        for (int i = 0; i < 5; i++) {
            assertEquals(401, call(post("/api/auth/login"), null, creds).status());
        }
        assertEquals(429, call(post("/api/auth/login"), null, creds).status());
    }

    @Test
    void registeredUserCanLogIn() throws Exception {
        String email = UUID.randomUUID() + "@example.test";
        call(post("/api/auth/register"), null, registration(email, "test-pass-123"));
        assertEquals(200, call(post("/api/auth/login"), null,
                Map.of("email", email, "password", "test-pass-123")).status());
    }
}
