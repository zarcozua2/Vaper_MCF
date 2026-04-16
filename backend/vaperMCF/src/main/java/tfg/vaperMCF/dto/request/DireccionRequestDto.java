package tfg.vaperMCF.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class DireccionRequestDto {
	
    @NotBlank(message = "La calle es obligatoria")
    private String calle;
    @NotBlank(message = "La ciudad es obligatoria")
    private String ciudad;
    @NotNull(message = "El código postal es obligatorio")
    private Integer codigoPostal;
    @NotBlank(message = "El pais es obligatorio")
    private String pais;
    private String tipo;
    @NotNull(message = "El ID de usuario es obligatorio")
    private Long idUsuario;
}
