# Etapa 1: compila com Maven (os testes rodam no CI, não aqui)
FROM eclipse-temurin:17-jdk AS build
WORKDIR /app
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -B -q dependency:go-offline
COPY src src
RUN ./mvnw -B -q package -DskipTests

# Etapa 2: só o JRE e o jar, rodando sem root
FROM eclipse-temurin:17-jre
WORKDIR /app
RUN useradd --system --uid 1001 ferrugem
COPY --from=build /app/target/ferrugem-api-*.jar app.jar
USER ferrugem
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
