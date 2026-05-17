package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.UsuarioResponseDto;
import tfg.vaperMCF.dto.request.UsuarioRequestDto;
import tfg.vaperMCF.exception.AppExceptions;
import tfg.vaperMCF.mapper.UsuarioMapper;
import tfg.vaperMCF.model.Carrito;
import tfg.vaperMCF.model.ListaDeseados;
import tfg.vaperMCF.model.Usuario;
import tfg.vaperMCF.repository.UsuarioRepository;
import tfg.vaperMCF.security.CustomUserDetails;
import tfg.vaperMCF.security.JwtService;
import tfg.vaperMCF.service.UsuarioService;
import tfg.vaperMCF.service.EmailService;
import tfg.vaperMCF.util.ValidacionUtils;

import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class UsuarioServiceImpl implements UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private UsuarioMapper usuarioMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private EmailService emailService;

    @Override
    public UsuarioResponseDto getUsuarioById(Long id) {
        Usuario entity = usuarioRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Usuario no encontrado"));
        return usuarioMapper.toResponse(entity);
    }

    @Override
    public List<UsuarioResponseDto> getAllUsuarios() {
        List<Usuario> entities = (List<Usuario>) usuarioRepository.findAll();
        return entities.stream()
                .map(e -> usuarioMapper.toResponse(e))
                .collect(Collectors.toList());
    }

    @Override
    public UsuarioResponseDto updateUsuario(Long id, UsuarioRequestDto request) {
        Usuario existing = usuarioRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Usuario no encontrado"));
        if (request.getNombre() != null && !request.getNombre().isBlank()) {
            existing.setNombre(request.getNombre());
        }
        if (request.getNombreReal() != null) {
            existing.setNombreReal(request.getNombreReal());
        }
        if (request.getApellidos() != null) {
            existing.setApellidos(request.getApellidos());
        }
        if (request.getDni() != null && !request.getDni().isBlank()) {
            if (!ValidacionUtils.esDniValido(request.getDni())) {
                throw new AppExceptions.BadRequestException("El DNI/NIE introducido no es válido");
            }
            existing.setDni(request.getDni());
        }
        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            existing.setEmail(request.getEmail());
        }
        if (request.getContrasenia() != null && !request.getContrasenia().isBlank()) {
            existing.setContrasenia(passwordEncoder.encode(request.getContrasenia()));
        }
        if (request.getTarjetaCredito() != null) {
            existing.setTarjetaCredito(request.getTarjetaCredito());
        }
        if (request.getTelefono() != null) {
            existing.setTelefono(request.getTelefono());
        }
        if (request.getAvatar() != null) {
            existing.setAvatar(request.getAvatar());
        }
        return usuarioMapper.toResponse(usuarioRepository.save(existing));
    }

    @Override
    public void deleteUsuario(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Usuario no encontrado"));
        usuarioRepository.delete(usuario);
    }

    @Override
    public void solicitarBorrado(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Usuario no encontrado"));

        String code = String.format("%06d", new java.util.Random().nextInt(999999));
        usuario.setCodigoBorrado(code);
        usuarioRepository.save(usuario);

        String asunto = "Código de confirmación para eliminar cuenta | VaperMCF";
        String cuerpo = "Hola " + usuario.getNombre() + ",\n\n" +
                "Has solicitado eliminar tu cuenta. Tu código de verificación es: " + code + "\n\n" +
                "Si no fuiste tú, ignora este mensaje y te recomendamos cambiar tu contraseña.\n\nSaludos,\nEl equipo de VaperMCF.";
        emailService.enviarCorreoSencillo(usuario.getEmail(), asunto, cuerpo);
    }

    @Override
    public void confirmarBorrado(Long id, String codigo) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Usuario no encontrado"));

        if (codigo == null || !codigo.equals(usuario.getCodigoBorrado())) {
            throw new AppExceptions.BadRequestException("Código incorrecto");
        }

        usuarioRepository.delete(usuario);
    }

    @Override
    @Transactional(noRollbackFor = AppExceptions.UnauthorizedException.class)
    public UsuarioResponseDto login(UsuarioRequestDto request) {
        Usuario usuario = usuarioRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException(
                        "Credenciales no validas"));

        if (usuario.getTiempoBloqueo() != null) {
            if (LocalDateTime.now().isBefore(usuario.getTiempoBloqueo())) {
                throw new AppExceptions.UnauthorizedException(
                        "Cuenta bloqueada temporalmente. Inténtalo de nuevo en 30 segundos.");
            } else {

                usuario.setTiempoBloqueo(null);
                usuario.setIntentosFallidos(0);
                usuarioRepository.save(usuario);
            }
        }

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getContrasenia()));
        } catch (Exception e) {
            Integer current = usuario.getIntentosFallidos();
            int fallos = (current == null ? 0 : current) + 1;
            usuario.setIntentosFallidos(fallos);

            if (fallos >= 3) {
                usuario.setTiempoBloqueo(LocalDateTime.now().plusSeconds(30));
                usuario.setIntentosFallidos(0);
                usuarioRepository.save(usuario);
                throw new AppExceptions.UnauthorizedException(
                        "Cuenta bloqueada por demasiados intentos. Espera 30 segundos.");
            }

            usuarioRepository.save(usuario);
            throw new AppExceptions.UnauthorizedException(
                    "Credenciales no validas (" + (3 - fallos) + " intentos restantes).");
        }

        Integer actuales = usuario.getIntentosFallidos();
        if ((actuales != null && actuales > 0) || usuario.getTiempoBloqueo() != null) {
            usuario.setIntentosFallidos(0);
            usuario.setTiempoBloqueo(null);
            usuarioRepository.save(usuario);
        }

        CustomUserDetails userDetails = new CustomUserDetails(usuario);
        String jwtToken = jwtService.generateToken(userDetails);

        UsuarioResponseDto resp = usuarioMapper.toResponse(usuario);
        resp.setToken(jwtToken);
        return resp;
    }

    @Override
    public UsuarioResponseDto registro(UsuarioRequestDto request) {

        if (request.getNombre() == null || request.getNombre().isBlank()) {
            throw new AppExceptions.BadRequestException("El nombre es obligatorio");
        }
        Optional<Usuario> existente = usuarioRepository.findByEmail(request.getEmail());
        if (existente.isPresent()) {
            throw new AppExceptions.BadRequestException("Ya existe una cuenta con ese correo electrónico");
        }

        Usuario nuevo = new Usuario(request.getEmail(), request.getNombre(),
                passwordEncoder.encode(request.getContrasenia()));

        ListaDeseados lista = new ListaDeseados();
        lista.setFechaCreacion(LocalDateTime.now());
        lista.setUsuario(nuevo);
        nuevo.setListaDeseados(lista);

        Carrito carrito = new Carrito();
        carrito.setFechaActualizacion(LocalDateTime.now());
        carrito.setUsuario(nuevo);
        nuevo.setCarrito(carrito);

        nuevo = usuarioRepository.save(nuevo);

        CustomUserDetails userDetails = new CustomUserDetails(nuevo);
        String jwtToken = jwtService.generateToken(userDetails);

        UsuarioResponseDto resp = usuarioMapper.toResponse(nuevo);
        resp.setToken(jwtToken);
        return resp;
    }

    @Override
    public void solicitarRecuperacion(String email) {
        if (email == null || email.isBlank()) {
            throw new AppExceptions.BadRequestException("El email es obligatorio");
        }
        Usuario usuario = usuarioRepository.findByEmail(email).orElse(null);
        if (usuario == null) {

            return;
        }

        String code = String.format("%06d", new java.util.Random().nextInt(999999));
        usuario.setCodigoBorrado(code);
        usuarioRepository.save(usuario);

        String asunto = "Código para recuperar contraseña | VaperMCF";
        String cuerpo = "Hola " + usuario.getNombre() + ",\n\n" +
                "Has solicitado recuperar tu contraseña. Tu código de verificación es: " + code + "\n\n" +
                "Si no fuiste tú, ignora este mensaje.\n\nSaludos,\nEl equipo de VaperMCF.";
        emailService.enviarCorreoSencillo(usuario.getEmail(), asunto, cuerpo);
    }

    @Override
    public boolean verificarCodigoRecuperacion(String email, String codigo) {
        if (email == null || codigo == null)
            return false;
        Usuario usuario = usuarioRepository.findByEmail(email).orElse(null);
        if (usuario == null)
            return false;

        return codigo.equals(usuario.getCodigoBorrado());
    }

    @Override
    public void resetPassword(String email, String codigo, String nuevaContrasenia) {
        if (email == null || codigo == null || nuevaContrasenia == null || nuevaContrasenia.isBlank()) {
            throw new AppExceptions.BadRequestException("Datos incorrectos");
        }
        if (nuevaContrasenia.length() < 6) {
            throw new AppExceptions.BadRequestException("La contraseña debe tener al menos 6 caracteres");
        }
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new AppExceptions.BadRequestException("Usuario no encontrado"));

        if (!codigo.equals(usuario.getCodigoBorrado())) {
            throw new AppExceptions.BadRequestException("Código incorrecto o expirado");
        }

        usuario.setContrasenia(passwordEncoder.encode(nuevaContrasenia));
        usuario.setCodigoBorrado(null);
        usuario.setIntentosFallidos(0);
        usuario.setTiempoBloqueo(null);

        usuarioRepository.save(usuario);
    }
}
