package tfg.vaperMCF.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class DescuentoRequestDto {
	
    @NotBlank(message = "El código de descuento es obligatorio")
    private String codigo;
    @NotBlank(message = "El tipo de descuento es obligatorio")
    private String tipo;
    @NotNull(message = "El valor del descuento es obligatorio")
    private Double valor;
    @NotNull(message = "La fecha de expiración es obligatoria")
    private LocalDateTime fechaExpiracion;
    private Integer usoMaximo;
}
