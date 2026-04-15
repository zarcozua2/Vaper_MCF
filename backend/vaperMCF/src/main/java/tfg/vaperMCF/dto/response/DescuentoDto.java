package tfg.vaperMCF.dto.response;

import java.time.LocalDateTime;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class DescuentoDto {
    private Long idDescuento;
    private String codigo;
    private String tipo;
    private Double valor;
    private LocalDateTime fechaExpiracion;
    private Integer usoMaximo;
}
