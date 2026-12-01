package dev.balbino.ferrugem.auth;

import dev.balbino.ferrugem.common.BusinessException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    public record Session(String token, UserView user) {
    }

    public record UserView(Long id, String name, String email, String role) {
        static UserView of(AppUser u) {
            return new UserView(u.getId(), u.getName(), u.getEmail(), u.getRole().name());
        }
    }

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtEncoder jwt;
    private final long ttlMinutes;

    public AuthService(UserRepository users, PasswordEncoder encoder, JwtEncoder jwt,
                       @Value("${app.jwt.ttl-minutes}") long ttlMinutes) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
        this.ttlMinutes = ttlMinutes;
    }

    @Transactional
    public Session register(String name, String email, String password) {
        if (users.existsByEmailIgnoreCase(email)) {
            throw new BusinessException("Já existe uma conta com este e-mail.");
        }
        AppUser user = users.save(new AppUser(name.trim(), email.trim().toLowerCase(),
                encoder.encode(password), AppUser.Role.CUSTOMER));
        return sessionFor(user);
    }

    @Transactional(readOnly = true)
    public Session login(String email, String password) {
        AppUser user = users.findByEmailIgnoreCase(email.trim())
                .filter(u -> encoder.matches(password, u.getPasswordHash()))
                // mesma mensagem para e-mail inexistente e senha errada: não revela quem tem conta
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou senha incorretos."));
        return sessionFor(user);
    }

    @Transactional(readOnly = true)
    public UserView me(long userId) {
        return users.findById(userId).map(UserView::of)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    private Session sessionFor(AppUser user) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("ferrugem-api")
                .subject(user.getId().toString())
                .issuedAt(now)
                .expiresAt(now.plus(ttlMinutes, ChronoUnit.MINUTES))
                .claim("roles", List.of(user.getRole().name()))
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = jwt.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return new Session(token, UserView.of(user));
    }
}
