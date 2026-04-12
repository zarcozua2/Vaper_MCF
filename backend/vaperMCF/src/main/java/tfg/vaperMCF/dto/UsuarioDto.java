package tfg.vaperMCF.dto;

/**
 * DTO de respuesta con los datos públicos del Usuario.
 * NUNCA devolver la contraseña al frontend.
 *
 * Usado en la respuesta de login y registro:
 *   POST /api/usuarios/login
 *   POST /api/usuarios/registro
 */
public class UsuarioDto {

    private Long   idUsuario;
    private String nombre;
    private String email;
    private String fechaCreacion;   // String formateado (ISO-8601)

    // -------------------------
    //  Constructor vacío
    // -------------------------
    public UsuarioDto() {}

    // -------------------------
    //  Getters y Setters
    // -------------------------
    public Long   getIdUsuario()              { return idUsuario; }
    public void   setIdUsuario(Long id)       { this.idUsuario = id; }

    public String getNombre()                 { return nombre; }
    public void   setNombre(String nombre)    { this.nombre = nombre; }

    public String getEmail()                  { return email; }
    public void   setEmail(String email)      { this.email = email; }

    public String getFechaCreacion()          { return fechaCreacion; }
    public void   setFechaCreacion(String f)  { this.fechaCreacion = f; }
}
