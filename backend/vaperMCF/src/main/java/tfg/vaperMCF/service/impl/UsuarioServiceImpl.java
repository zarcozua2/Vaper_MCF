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
        if (request.getApellidos() != null) {
            existing.setApellidos(request.getApellidos());
        }
        if (request.getDni() != null) {
            existing.setDni(request.getDni());
        }
        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            existing.setEmail(request.getEmail());
        }
        if (request.getContrasenia() != null && !request.getContrasenia().isBlank()) {
            existing.setContrasenia(request.getContrasenia());
        }
        if (request.getTarjetaCredito() != null) {
            existing.setTarjetaCredito(request.getTarjetaCredito());
        }
        if (request.getTelefono() != null) {
            existing.setTelefono(request.getTelefono());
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
    public UsuarioResponseDto login(UsuarioRequestDto request) {
        // Autenticar la petición usando AuthenticationManager y BCrypt
        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getContrasenia())
            );
        } catch (Exception e) {
            throw new AppExceptions.UnauthorizedException("La contraseña es incorrecta o la cuenta no existe");
        }

        Usuario usuario = usuarioRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("No existe una cuenta con ese correo electrónico"));

        // Generar Token JWT
        CustomUserDetails userDetails = new CustomUserDetails(usuario);
        String jwtToken = jwtService.generateToken(userDetails);

        UsuarioResponseDto resp = usuarioMapper.toResponse(usuario);
        resp.setToken(jwtToken);
        return resp;
    }

    @Override
    public UsuarioResponseDto registro(UsuarioRequestDto request) {
        // Validar que el nombre no esté vacío
        if (request.getNombre() == null || request.getNombre().isBlank()) {
            throw new AppExceptions.BadRequestException("El nombre es obligatorio");
        }

        // Comprobar que no exista ya un usuario con ese email
        Optional<Usuario> existente = usuarioRepository.findByEmail(request.getEmail());
        if (existente.isPresent()) {
            throw new AppExceptions.BadRequestException("Ya existe una cuenta con ese correo electrónico");
        }

        // Crear nuevo usuario encriptando la contraseña con BCrypt
        Usuario nuevo = new Usuario(request.getEmail(), request.getNombre(), passwordEncoder.encode(request.getContrasenia()));
        
        // Inicializar Lista de Deseos
        ListaDeseados lista = new ListaDeseados();
        lista.setFechaCreacion(LocalDateTime.now());
        lista.setUsuario(nuevo);
        nuevo.setListaDeseados(lista);

        // Inicializar Carrito
        Carrito carrito = new Carrito();
        carrito.setFechaActualizacion(LocalDateTime.now());
        carrito.setUsuario(nuevo);
        nuevo.setCarrito(carrito);
        
        nuevo = usuarioRepository.save(nuevo);

        // Generar Token JWT para el nuevo usuario
        CustomUserDetails userDetails = new CustomUserDetails(nuevo);
        String jwtToken = jwtService.generateToken(userDetails);

        UsuarioResponseDto resp = usuarioMapper.toResponse(nuevo);
        resp.setToken(jwtToken);
        return resp;
    }
}
