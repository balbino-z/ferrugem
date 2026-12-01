package dev.balbino.ferrugem.auth;

import dev.balbino.ferrugem.auth.AuthService.Session;
import dev.balbino.ferrugem.auth.AuthService.UserView;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
public class AuthController {

    public record RegisterRequest(@NotBlank @Size(max = 80) String name,
                                  @NotBlank @Email @Size(max = 160) String email,
                                  @NotBlank @Size(min = 8, max = 72) String password) {
    }

    public record LoginRequest(@NotBlank String email, @NotBlank String password) {
    }

    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/api/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Session register(@Valid @RequestBody RegisterRequest req) {
        return auth.register(req.name(), req.email(), req.password());
    }

    @PostMapping("/api/auth/login")
    public Session login(@Valid @RequestBody LoginRequest req) {
        return auth.login(req.email(), req.password());
    }

    @GetMapping("/api/me")
    public UserView me(@AuthenticationPrincipal Jwt jwt) {
        return auth.me(Long.parseLong(jwt.getSubject()));
    }
}
