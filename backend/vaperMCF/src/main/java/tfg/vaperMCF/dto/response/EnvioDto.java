package tfg.vaperMCF.dto.response;

import java.time.LocalDateTime;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class EnvioDto {
    private Long idEnvio;
    private String empresaTransporte;
    private String numeroSeguimiento;
    private String estadoActual;
    private LocalDateTime fechaEstimadaEntrega;
}
