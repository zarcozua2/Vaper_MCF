package tfg.vaperMCF.dto.response;

import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
public class DetalleListaDeseadosDto {
    private Long idDetalleListaDeseados;
    private LocalDateTime fechaAgregado;
    private ProductoDto producto;
}
