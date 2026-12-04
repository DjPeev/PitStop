# AutoService Reminder — Backend

Spring Boot REST API за система за клиенти и автоматични напомняния за автосервизи.

## Технологии
- Java 17, Spring Boot 3.3
- Spring Security + JWT (stateless auth)
- Spring Data JPA + MySQL
- Spring Mail (email известия), заготовки за SMS/Viber
- `@Scheduled` job за ежедневна проверка и изпращане на напомняния

## Изисквания
- JDK 17+
- Maven 3.9+
- MySQL 8+ (локално или в Docker)

## Стартиране локално

1. Създай MySQL база (или остави `createDatabaseIfNotExist=true` в `application.yml` да го направи автоматично):
   ```sql
   CREATE DATABASE autoservice_db CHARACTER SET utf8mb4;
   ```

2. Задай тайните. Или чрез файл `backend/application-local.yml` (в `.gitignore` е):
   ```yaml
   spring:
     datasource:
       password: 'твоята_парола'
   app:
     jwt:
       secret: 'случаен низ, поне 32 байта'
   ```
   или чрез environment променливи: `DB_PASSWORD` и `JWT_SECRET` (задължителни), по желание
   `DB_URL`, `DB_USERNAME`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_HEALTH_ENABLED`, `CORS_ORIGIN`.

3. Стартирай от папка `backend/`:
   ```bash
   mvn spring-boot:run
   ```

   API-то тръгва на `http://localhost:8080`.

   Hibernate автоматично създава таблиците при първо стартиране (`ddl-auto: update`).
   Файлът `schema-reference.sql` е само за справка / ръчно създаване, ако предпочиташ.

## API Endpoints

### Автентикация (публични)
- `POST /api/auth/register` — регистрация на нов автосервиз + собственик
- `POST /api/auth/login` — вход, връща JWT token

За всички останали заявки — header: `Authorization: Bearer <token>`

### Клиенти
- `GET /api/clients` — списък (или `?query=име` за търсене)
- `POST /api/clients`
- `PUT /api/clients/{id}`
- `DELETE /api/clients/{id}`

### Автомобили
- `GET /api/vehicles` (или `?clientId=` за филтър по клиент)
- `POST /api/vehicles`
- `PUT /api/vehicles/{id}`
- `DELETE /api/vehicles/{id}`

### Сервизни посещения
- `GET /api/service-visits` (или `?vehicleId=`)
- `POST /api/service-visits` — при подаден `nextServiceDate` автоматично се създава ново напомняне

### Администрация (само роля `ADMIN`)
- `GET /api/admin/service-centers` — списък на всички сервизи
- `GET /api/admin/service-centers/{id}` — всички данни на един сервиз (само четене)
- `GET /api/me` — текущият потребител (за всеки влязъл)

### Dashboard
- `GET /api/dashboard` — днешни/предстоящи/просрочени напомняния + статистика

## Логика на напомнянията

`ReminderService` съдържа `@Scheduled(cron = "0 0 8 * * *")` задача, която всеки ден в 08:00:
1. маркира просрочени напомняния (SENT с минала дата, без последвало посещение),
2. изпраща всички PENDING напомняния с падеж до `app.notifications.reminder-days-before` дни напред (вкл. пропуснатите),
3. опитва последователно през наличните канали: Email → SMS → Viber (първият успешен спира веригата).

Всеки канал е отделна имплементация на `NotificationSender` интерфейса
(`EmailNotificationSender`, `SmsNotificationSender`, `ViberNotificationSender`)
— лесно се добавя нов канал или се сменя доставчик, без да се пипа бизнес логиката.

**Забележка:** SMS и Viber в момента са заготовки и не отчитат изпращане — трябва да
попълниш реален HTTP call към избрания от теб доставчик (Twilio, българска SMS
шлюз услуга, Viber Business Messages API и т.н.) и да зададеш `SMS_API_KEY` /
`VIBER_API_KEY`.

## Мулти-tenant модел

Всеки регистриран автосервиз (`ServiceCenter`) вижда само своите клиенти,
автомобили и посещения — `serviceCenterId` се взима от JWT токена на логнатия
потребител (`CustomUserDetails`) и се прилага във всеки service метод, а не
се приема от клиента, за да не може един сервиз да чете данните на друг.

## Следващи стъпки (не са в тази версия)
- Refresh tokens / logout blacklist
- Пагинация на списъците (клиенти/автомобили/посещения)
- Роли и права за EMPLOYEE (в момента и двете роли имат еднакъв достъп)
- Реална SMS/Viber интеграция
- Frontend (React) — виж `/frontend`
