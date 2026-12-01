package dev.balbino.ferrugem;

import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.lessThanOrEqualTo;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;

class CatalogApiTest extends ApiTestSupport {

    @Test
    void listaACollecaoSemLogin() throws Exception {
        mvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(8)))
                .andExpect(jsonPath("$[*].slug", hasItem("jaqueta-oficina")));
    }

    @Test
    void filtraPorCategoriaEPreco() throws Exception {
        mvc.perform(get("/api/products").param("category", "acessorios").param("maxPriceCents", "10000"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].category", everyItem(is("acessorios"))))
                .andExpect(jsonPath("$[*].priceCents", everyItem(lessThanOrEqualTo(10000))));
    }

    @Test
    void filtroDeTamanhoIgnoraTamanhoEsgotado() throws Exception {
        // o moletom tem P com estoque zero no seed
        mvc.perform(get("/api/products").param("size", "P"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].slug", not(hasItem("moletom-ferrugem"))));
    }

    @Test
    void detalheMostraTamanhosEDisponibilidade() throws Exception {
        mvc.perform(get("/api/products/camisa-bigode-fino"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.priceCents", is(18990)))
                .andExpect(jsonPath("$.variants[3].size", is("GG")))
                .andExpect(jsonPath("$.variants[3].available", is(false)));
    }

    @Test
    void produtoInexistenteDevolve404ComProblemDetail() throws Exception {
        mvc.perform(get("/api/products/nao-existe"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail", is("Produto não encontrado.")));
    }
}
