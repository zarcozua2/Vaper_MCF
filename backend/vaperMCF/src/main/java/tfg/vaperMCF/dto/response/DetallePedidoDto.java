package tfg.vaperMCF.dto.response;

import java.math.BigDecimal;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class DetallePedidoDto {
    private Long idDetallePedido;
    private Integer cantidad;
    private BigDecimal precioUnitarioFijo;
    private BigDecimal subtotal;
    private ProductoDto producto;
}
