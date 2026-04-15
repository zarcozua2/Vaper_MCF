package tfg.vaperMCF.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class EnvioRequestDto {
    @NotNull(message = "El ID de pedido es obligatorio")
    private Long idPedido;
    
    private String empresaTransporte;
    private String numeroSeguimiento;
    private String estadoActual;
    private LocalDateTime fechaEstimadaEntrega;
}
