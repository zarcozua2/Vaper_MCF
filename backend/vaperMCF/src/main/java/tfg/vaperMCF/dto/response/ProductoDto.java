package tfg.vaperMCF.dto.response;

import java.math.BigDecimal;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class ProductoDto {
    private Long idProducto;
    private String nombre;
    private String descripcion;
    private BigDecimal precio;
    private String imageUrl;
    private Integer stock;
    private double promedioPuntuacion;
    private CategoriaDto categoria;
}
