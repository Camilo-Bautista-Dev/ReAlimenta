
package com.Realimenta.Realimenta_api.documentation;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI realimentaOpenAPI() {

        final String esquemaSeguridad = "Bearer Authentication";

        return new OpenAPI()
                .info(new Info()
                        .title("API ReAlimenta")
                        .description(
                                "API REST para la gestión de alimentos, " +
                                "donaciones, solicitudes y usuarios de ReAlimenta."
                        )
                        .version("1.0.0")
                )
                .addSecurityItem(
                        new SecurityRequirement()
                                .addList(esquemaSeguridad)
                )
                .components(
                        new Components()
                                .addSecuritySchemes(
                                        esquemaSeguridad,
                                        new SecurityScheme()
                                                .name(esquemaSeguridad)
                                                .type(SecurityScheme.Type.HTTP)
                                                .scheme("bearer")
                                                .bearerFormat("JWT")
                                                .description(
                                                        "Introduce el token JWT obtenido al iniciar sesión."
                                                )
                                )
                );
    }
}
