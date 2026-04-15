package tfg.vaperMCF.dto.response;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class DetalleCarritoDto {
    private Long idDetalleCarrito;
    private Integer cantidad;
    private ProductoDto producto; // Contiene sub-datos del producto pero evita ciclos
}
