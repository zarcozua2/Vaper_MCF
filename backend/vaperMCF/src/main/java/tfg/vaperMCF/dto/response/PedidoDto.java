package tfg.vaperMCF.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class PedidoDto {
	private Long idPedido;
    private String nombreReceptor;
    private String direccionCompleta;
    private BigDecimal precioTotal;
    private LocalDateTime fechaPedido;
    private String estadoPago;
    private String estadoEnvio;
    // Omitimos Usuario, Detalles, Pagos, etc. (Si necesitas los detalles del pedido, haríamos un DetallePedidoDTO más adelante).
}
