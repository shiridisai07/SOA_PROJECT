FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY . .
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
ENV JAVA_TOOL_OPTIONS="-Xmx220m -Xms64m -XX:MaxMetaspaceSize=110m -XX:+UseSerialGC"
EXPOSE 8086
ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT:-8086} -jar app.jar"]
