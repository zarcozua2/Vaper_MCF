package tfg.vaperMCF.dto.response;

import java.time.LocalDateTime;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class ResenaDto {
	private Long idResena;
    private Integer calificacion;
    private String comentario;
    private LocalDateTime fecha;
    private String nombreUsuario;
    private boolean anonimo;
}
