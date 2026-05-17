package tfg.vaperMCF.dto.response;

import java.time.LocalDateTime;
import java.util.List;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class UsuarioResponseDto {
	private Long idUsuario;
    private String email;
    private String nombre;
    private String nombreReal;
    private String apellidos;
    private String dni;
    private String tarjetaCredito;
    private String telefono;
    private String avatar;
    private LocalDateTime fechaCreacion;
    private String token; // JWT token
    
    // Relaciones 1 a 1
    private CarritoDto carrito;
    private ListaDeseadosDto listaDeseados;

    // Relaciones 1 a N
    private List<DireccionDto> direcciones;
    private List<PedidoDto> pedidos;
    private List<ResenaDto> resenas;
}
