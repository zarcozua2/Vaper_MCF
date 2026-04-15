package tfg.vaperMCF.dto.response;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor

public class DireccionDto {
	
	private Long idDireccion;
    private String calle;
    private String ciudad;
    private Integer codigoPostal;
    private String pais;
    private String tipo;
}