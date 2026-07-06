package io.github.raeperd.realworld.application.security;

import io.github.raeperd.realworld.domain.jwt.JWTDeserializer;
import io.github.raeperd.realworld.domain.jwt.JWTPayload;
import jakarta.servlet.FilterChain;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.security.core.context.SecurityContextHolder.clearContext;
import static org.springframework.security.core.context.SecurityContextHolder.getContext;

/**
 * Cobertura de decisao (branch coverage) do filtro io.github.raeperd.realworld.application.security.JWTAuthenticationFilter#doFilterInternal.
 *
 * O metodo sob teste possui, em essencia, uma unica cadeia Optional com dois pontos de decisao:
 *   D1) Authorization header presente vs. ausente        (Optional#ofNullable)
 *   D2) Header comeca com "Token " vs. nao comeca         (Optional#filter)
 * A esses dois pontos de decisao soma-se um terceiro cenario relevante do ponto de vista
 * estrutural: o caminho de excecao lancado por JWTDeserializer#jwtPayloadFromJWT, que nao
 * e capturado pelo filtro e deve propagar antes de qualquer chamada a filterChain.doFilter.
 *
 * Tabela de decisao (para documentacao, ver DECISOES.md):
 *
 *  Caso | Header Authorization         | jwtDeserializer          | Resultado esperado
 *  -----|-------------------------------|---------------------------|------------------------------------------
 *  T1   | ausente (null)                 | nao invocado              | contexto de seguranca permanece vazio; chain.doFilter chamado
 *  T2   | presente, sem prefixo "Token " | nao invocado              | contexto de seguranca permanece vazio; chain.doFilter chamado
 *  T3   | presente, com prefixo "Token " | retorna payload valido   | Authentication setado no contexto; chain.doFilter chamado
 *  T4   | presente, com prefixo "Token " | lanca IllegalArgumentException | excecao propaga; chain.doFilter NAO e chamado
 */
@ExtendWith(MockitoExtension.class)
class JWTAuthenticationFilterTest {

    private static final String VALID_TOKEN = "HEADER.PAYLOAD.SIGNATURE";

    @Mock
    private JWTDeserializer jwtDeserializer;

    @Mock
    private HttpServletRequest request;

    @Mock
    private HttpServletResponse response;

    @Mock
    private FilterChain filterChain;

    private JWTAuthenticationFilter filter;

    @BeforeEach
    void initializeFilter() {
        filter = new JWTAuthenticationFilter(jwtDeserializer);
    }

    @AfterEach
    void clearSecurityContext() {
        clearContext();
    }

    @Test
    void when_authorizationHeader_isAbsent_expect_contextRemainsEmpty_and_chainProceeds() throws Exception {
        when(request.getHeader(AUTHORIZATION)).thenReturn(null);

        filter.doFilterInternal(request, response, filterChain);

        assertThat(getContext().getAuthentication()).isNull();
        verify(filterChain).doFilter(request, response);
        verifyNoInteractions(jwtDeserializer);
    }

    @Test
    void when_authorizationHeader_doesNotStartWithTokenPrefix_expect_contextRemainsEmpty_and_chainProceeds() throws Exception {
        when(request.getHeader(AUTHORIZATION)).thenReturn("Basic dXNlcjpwYXNz");

        filter.doFilterInternal(request, response, filterChain);

        assertThat(getContext().getAuthentication()).isNull();
        verify(filterChain).doFilter(request, response);
        verifyNoInteractions(jwtDeserializer);
    }

    @Test
    void when_authorizationHeader_hasTokenPrefix_and_tokenIsValid_expect_authenticationIsSet_and_chainProceeds() throws Exception {
        final var payload = mock(JWTPayload.class);
        when(request.getHeader(AUTHORIZATION)).thenReturn("Token " + VALID_TOKEN);
        when(jwtDeserializer.jwtPayloadFromJWT(VALID_TOKEN)).thenReturn(payload);

        filter.doFilterInternal(request, response, filterChain);

        final var authentication = getContext().getAuthentication();
        assertThat(authentication).isNotNull();
        assertThat(authentication.isAuthenticated()).isTrue();
        assertThat(authentication.getPrincipal()).isEqualTo(payload);
        assertThat(authentication.getCredentials()).isEqualTo(VALID_TOKEN);
        verify(filterChain).doFilter(request, response);
    }

    @Test
    void when_authorizationHeader_hasTokenPrefix_but_tokenIsInvalid_expect_exceptionPropagates_and_chainNeverCalled() {
        when(request.getHeader(AUTHORIZATION)).thenReturn("Token " + VALID_TOKEN);
        when(jwtDeserializer.jwtPayloadFromJWT(VALID_TOKEN))
                .thenThrow(new IllegalArgumentException("Token expired"));

        assertThatThrownBy(() -> filter.doFilterInternal(request, response, filterChain))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Token expired");

        assertThat(getContext().getAuthentication()).isNull();
    }

    @Test
    void when_authorizationHeader_isEmptyString_expect_contextRemainsEmpty_and_chainProceeds() throws Exception {
        // Caso de fronteira funcional: string vazia nao e null, mas tambem nao comeca com "Token ",
        // reforcando a particao de equivalencia "presente porem invalido" atraves de D2.
        when(request.getHeader(AUTHORIZATION)).thenReturn("");

        filter.doFilterInternal(request, response, filterChain);

        assertThat(getContext().getAuthentication()).isNull();
        verify(filterChain).doFilter(request, response);
        verifyNoInteractions(jwtDeserializer);
    }
}
