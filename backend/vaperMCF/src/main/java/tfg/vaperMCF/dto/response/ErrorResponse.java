package tfg.vaperMCF.dto.response;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class ErrorResponse {
    private LocalDateTime fecha;
    private String mensaje;
    private int estado;
    
    public ErrorResponse(LocalDateTime fecha, String mensaje, int estado) {
        this.fecha = fecha;
        this.mensaje = mensaje;
        this.estado = estado;
    }
}
