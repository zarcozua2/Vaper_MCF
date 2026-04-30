package tfg.vaperMCF.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
public class PedidoDto {
    private Long idPedido;
    private String nombreReceptor;
    private String direccionCompleta;
    private String telefonoContacto;
    private BigDecimal precioTotal;
    private LocalDateTime fechaPedido;
    private String estadoPago;
    private String estadoEnvio;
    private String dni;
    private DireccionDto direccion;
    private DireccionDto direccionFacturacion;
    private List<DetallePedidoDto> detalles;
}
