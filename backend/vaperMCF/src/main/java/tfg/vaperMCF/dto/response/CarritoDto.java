package tfg.vaperMCF.dto.response;

import java.time.LocalDateTime;
import lombok.Data;
import lombok.NoArgsConstructor;
//TODO: Revisar todos los dto response,.
@Data
@NoArgsConstructor
public class CarritoDto {
	private Long idCarrito;
    private LocalDateTime fechaActualizacion;
}
