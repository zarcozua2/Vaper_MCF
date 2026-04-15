package tfg.vaperMCF.dto.response;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class CategoriaDto {
    private Long idCategoria;
    private String nombreCategoria;
    private String descripcion;
}
