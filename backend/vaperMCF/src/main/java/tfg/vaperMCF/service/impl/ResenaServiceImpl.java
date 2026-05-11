package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.ResenaDto;
import tfg.vaperMCF.dto.request.ResenaRequestDto;
import tfg.vaperMCF.exception.AppExceptions;
import tfg.vaperMCF.mapper.ResenaMapper;
import tfg.vaperMCF.model.Producto;
import tfg.vaperMCF.model.Resena;
import tfg.vaperMCF.model.Usuario;
import tfg.vaperMCF.repository.ProductoRepository;
import tfg.vaperMCF.repository.ResenaRepository;
import tfg.vaperMCF.repository.UsuarioRepository;
import tfg.vaperMCF.service.ResenaService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ResenaServiceImpl implements ResenaService {

    @Autowired
    private ResenaRepository resenaRepository;

    @Autowired
    private tfg.vaperMCF.repository.PedidoRepository pedidoRepository;

    @Autowired
    private ProductoRepository productoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ResenaMapper resenaMapper;

    @Override
    public ResenaDto getResenaById(Long id) {
        Resena entity = resenaRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Resena no encontrada"));
        return resenaMapper.toResponse(entity);
    }

    @Override
    public List<ResenaDto> getAllResenas() {
        return resenaRepository.findAll().stream()
                .map(resenaMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ResenaDto> getResenasByProducto(Long idProducto) {
        return resenaRepository.findByProductoIdProducto(idProducto).stream()
                .map(resenaMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public boolean existeResenaDeUsuarioParaProducto(Long idUsuario, Long idProducto) {
        return resenaRepository.existsByUsuarioIdUsuarioAndProductoIdProducto(idUsuario, idProducto);
    }

    @Override
    public ResenaDto createResena(ResenaRequestDto request) {
        // 1. Validar que el usuario ha comprado el producto
        if (!pedidoRepository.hasUsuarioCompradoProducto(request.getIdUsuario(), request.getIdProducto())) {
            throw new AppExceptions.BadRequestException("El usuario debe comprar el producto para dejar una reseña");
        }

        // 2. Validar que el usuario no ha reseñado ya este producto (máx. 1 reseña)
        if (resenaRepository.existsByUsuarioIdUsuarioAndProductoIdProducto(
                request.getIdUsuario(), request.getIdProducto())) {
            throw new AppExceptions.BadRequestException("Ya has publicado una reseña para este producto");
        }

        // 3. Recuperar entidades asociadas
        Producto producto = productoRepository.findById(request.getIdProducto())
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Producto no encontrado"));
        Usuario usuario = usuarioRepository.findById(request.getIdUsuario())
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Usuario no encontrado"));

        // 4. Construir y guardar la reseña
        Resena resena = resenaMapper.toEntity(request);
        resena.setProducto(producto);
        resena.setUsuario(usuario);
        resena.setFecha(LocalDateTime.now());

        resena = resenaRepository.save(resena);
        return resenaMapper.toResponse(resena);
    }

    @Override
    public ResenaDto updateResena(Long id, ResenaRequestDto request) {
        Resena existing = resenaRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Resena no encontrada"));
        // TODO: Actualizacion manual requerida
        return resenaMapper.toResponse(existing);
    }

    @Override
    public void deleteResena(Long id) {
        if (!resenaRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("Resena no encontrada");
        }
        resenaRepository.deleteById(id);
    }
}
