package tfg.vaperMCF.dto.response;

import java.time.LocalDateTime;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class PagoDto {
    private Long idPago;
    private String metodoPago;
    private String estado;
    private String idTransaccionExterna;
    private LocalDateTime fechaPago;
}
