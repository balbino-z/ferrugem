package dev.balbino.ferrugem;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class AuthApiTest extends ApiTestSupport {

    @Test
    void cadastroDevolveTokenQueAbreORecursoProtegido() throws Exception {
        String token = registerCustomer();
        mvc.perform(get("/api/me").header("Authorization", bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role", is("CUSTOMER")));
    }

    @Test
    void senhaErradaDevolve401() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","password":"senha-errada"}""".formatted(ADMIN_EMAIL)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void cadastroComSenhaCurtaDevolve400() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"X","email":"curta@teste.dev","password":"123"}"""))
                .andExpect(status().isBadRequest());
    }

    @Test
    void carrinhoSemTokenDevolve401() throws Exception {
        mvc.perform(get("/api/cart")).andExpect(status().isUnauthorized());
    }

    @Test
    void clienteNaoEntraNoAdmin() throws Exception {
        mvc.perform(get("/api/admin/orders").header("Authorization", bearer(registerCustomer())))
                .andExpect(status().isForbidden());
    }
}
