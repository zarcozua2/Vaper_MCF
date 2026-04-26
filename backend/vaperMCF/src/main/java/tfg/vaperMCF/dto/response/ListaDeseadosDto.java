package tfg.vaperMCF.dto.response;

import java.time.LocalDateTime;
import java.util.List;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class ListaDeseadosDto {
	private Long idListaDeseados;
    private LocalDateTime fechaCreacion;
    private List<DetalleListaDeseadosDto> detalles;
}
