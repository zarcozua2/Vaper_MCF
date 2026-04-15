package tfg.vaperMCF.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.NoArgsConstructor;

public class UsuarioRequestDto {
	
	@Data
	@NoArgsConstructor
	public class UsuarioRegistroRequestDTO {
		
		@NotBlank(message = "El email es obligatorio")
		@Email(message = "El formato del email no es válido")
		private String email;

		@NotBlank(message = "El nombre es obligatorio")
		private String nombre;

		@NotBlank(message = "La contraseña es obligatoria")
		private String contrasenia;
	}
}
