# Backend

Java 21 + Spring Boot 4.0.10 + Gradle 8.14.5. This starter uses Spring MVC with no database.

```bash
./gradlew bootRun
./gradlew clean test build
```

`GET http://localhost:8080/api/health` responds with `{"status":"UP","service":"opportunity-lab"}`.

## Gradle Wrapper

The `gradlew` shell script validates the included official Gradle 8.14.5 wrapper JAR against the checksum published by Gradle. If the JAR is missing, the script downloads it from the Gradle GitHub tag and verifies it before execution. The Gradle distribution is validated using `distributionSha256Sum`.

You may replace `gradlew` later by generating standard Gradle wrapper scripts: `./gradlew wrapper --gradle-version 8.14.5`, then commit the script changes too. Windows users should generate standard wrapper scripts using a locally installed Gradle; this starter doesn't include `gradlew.bat`.

This bootstrap is deliberately not presented as an official, fully bundled Gradle Wrapper. Review downloaded scripts and dependency configuration before running them in environments you don't trust.
