package tfg.vaperMCF.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.NoArgsConstructor;
//TODO: Revisar todos los dto request.
@Data
@NoArgsConstructor
public class CategoriaRequestDto {
    @NotBlank(message = "El nombre de la categoría es obligatorio")
    private String nombreCategoria;
    private String descripcion;
}
