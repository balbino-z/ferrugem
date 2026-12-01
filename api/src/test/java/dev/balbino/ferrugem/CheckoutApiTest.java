package dev.balbino.ferrugem;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class CheckoutApiTest extends ApiTestSupport {

    /** Cria pelo admin um produto com 1 peça, para o teste não depender do seed. */
    private long createSingleItemProduct(String adminToken) throws Exception {
        String body = mvc.perform(post("/api/admin/products").header("Authorization", bearer(adminToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Gravata Teste %s","description":"Peça única","category":"acessorios",
                                 "priceCents":5000,"artType":"tote","colorMain":"#A8241C","colorDetail":"#F5DDB2",
                                 "active":true,"sizes":[{"size":"U","stock":1}]}""".formatted(UUID.randomUUID())))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(body, "$.variants[0].id")).longValue();
    }

    private String addToCart(String token, long variantId, int qty) {
        return """
                {"variantId":%d,"quantity":%d}""".formatted(variantId, qty);
    }

    @Test
    void finalizarBaixaEstoqueCopiaPrecoEEsvaziaCarrinho() throws Exception {
        long variantId = createSingleItemProduct(loginAdmin());
        String customer = registerCustomer();

        mvc.perform(post("/api/cart/items").header("Authorization", bearer(customer))
                        .contentType(MediaType.APPLICATION_JSON).content(addToCart(customer, variantId, 1)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCents", is(5000)));

        mvc.perform(post("/api/orders").header("Authorization", bearer(customer)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status", is("CONFIRMADO")))
                .andExpect(jsonPath("$.totalCents", is(5000)))
                .andExpect(jsonPath("$.items[0].unitPriceCents", is(5000)));

        mvc.perform(get("/api/cart").header("Authorization", bearer(customer)))
                .andExpect(jsonPath("$.itemCount", is(0)));

        // a peça única acabou: outro cliente não consegue colocar no carrinho
        String other = registerCustomer();
        mvc.perform(post("/api/cart/items").header("Authorization", bearer(other))
                        .contentType(MediaType.APPLICATION_JSON).content(addToCart(other, variantId, 1)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail", is("Este tamanho esgotou.")));
    }

    @Test
    void naoDeixaPorNoCarrinhoMaisQueOEstoque() throws Exception {
        long variantId = createSingleItemProduct(loginAdmin());
        String customer = registerCustomer();
        mvc.perform(post("/api/cart/items").header("Authorization", bearer(customer))
                        .contentType(MediaType.APPLICATION_JSON).content(addToCart(customer, variantId, 2)))
                .andExpect(status().isConflict());
    }

    @Test
    void quandoOutroClienteLevaAUltimaPecaOPedidoFalhaSemGravarNada() throws Exception {
        long variantId = createSingleItemProduct(loginAdmin());
        String first = registerCustomer();
        String second = registerCustomer();
        for (String c : new String[] {first, second}) {
            mvc.perform(post("/api/cart/items").header("Authorization", bearer(c))
                            .contentType(MediaType.APPLICATION_JSON).content(addToCart(c, variantId, 1)))
                    .andExpect(status().isOk());
        }
        mvc.perform(post("/api/orders").header("Authorization", bearer(first))).andExpect(status().isCreated());
        mvc.perform(post("/api/orders").header("Authorization", bearer(second)))
                .andExpect(status().isConflict());
        // o carrinho do segundo continua lá, para ele decidir o que fazer
        mvc.perform(get("/api/cart").header("Authorization", bearer(second)))
                .andExpect(jsonPath("$.itemCount", is(1)));
    }

    @Test
    void carrinhoVazioNaoViraPedido() throws Exception {
        mvc.perform(post("/api/orders").header("Authorization", bearer(registerCustomer())))
                .andExpect(status().isConflict());
    }
}
