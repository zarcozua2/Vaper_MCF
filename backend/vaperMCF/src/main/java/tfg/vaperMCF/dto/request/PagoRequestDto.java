package tfg.vaperMCF.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class PagoRequestDto {
    @NotNull(message = "El ID de pedido es obligatorio")
    private Long idPedido;
    @NotBlank(message = "El método de pago es obligatorio")
    private String metodoPago;
    @NotBlank(message = "El estado de pago es obligatorio")
    private String estado;
    
    private String idTransaccionExterna;
}
