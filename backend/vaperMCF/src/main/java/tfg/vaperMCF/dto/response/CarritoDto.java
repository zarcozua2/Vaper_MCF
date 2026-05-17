package tfg.vaperMCF.dto.response;

import java.time.LocalDateTime;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class CarritoDto {
    private Long idCarrito;
    private LocalDateTime fechaActualizacion;
}
