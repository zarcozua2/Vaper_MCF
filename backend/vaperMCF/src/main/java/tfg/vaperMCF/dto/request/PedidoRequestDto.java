package tfg.vaperMCF.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class PedidoRequestDto {
    @NotNull(message = "El ID de usuario es obligatorio")
    private Long idUsuario;
    @NotNull(message = "El ID de dirección es obligatorio")
    private Long idDireccion;
    
    private Long idDescuento;
    
    @NotBlank(message = "El nombre del receptor es obligatorio")
    private String nombreReceptor;
    @NotBlank(message = "La dirección completa es obligatoria")
    private String direccionCompleta;
    
    private String ciudadEnvio;
    private String codigoPostalEnvio;
    private String paisEnvio;
    
    // Campos de facturación
    private Boolean mismaDireccionFacturacion;
    private String direccionCompletaFacturacion;
    private String ciudadFacturacion;
    private String codigoPostalFacturacion;
    private String paisFacturacion;
    
    @NotBlank(message = "El DNI/NIE es obligatorio")
    private String dni;
    
    @NotBlank(message = "El teléfono es obligatorio")
    private String telefonoContacto;
    
    @NotBlank(message = "La tarjeta de crédito es obligatoria")
    private String tarjetaCredito;
    
    @NotNull(message = "El precio total es obligatorio")
    private BigDecimal precioTotal;

    private Boolean guardarTarjeta;
    
    private Boolean guardarDireccion;
}
