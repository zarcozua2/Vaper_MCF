package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.ResenaDto;
import tfg.vaperMCF.dto.request.ResenaRequestDto;
import tfg.vaperMCF.exception.AppExceptions;
import tfg.vaperMCF.mapper.ResenaMapper;
import tfg.vaperMCF.model.Resena;
import tfg.vaperMCF.repository.ResenaRepository;
import tfg.vaperMCF.service.ResenaService;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ResenaServiceImpl implements ResenaService {

    @Autowired
    private ResenaRepository resenaRepository;
    
    @Autowired
    private tfg.vaperMCF.repository.PedidoRepository pedidoRepository;
    
    @Autowired
    private ResenaMapper resenaMapper;

    @Override
    public ResenaDto getResenaById(Long id) {
        Resena entity = resenaRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Resena no encontrado"));
        return resenaMapper.toResponse(entity);
    }

    @Override
    public List<ResenaDto> getAllResenas() {
        List<Resena> entities = (List<Resena>) resenaRepository.findAll();
        return entities.stream()
                .map(e -> resenaMapper.toResponse(e))
                .collect(Collectors.toList());
    }

    @Override
    public ResenaDto createResena(ResenaRequestDto request) {
        if (!pedidoRepository.hasUsuarioCompradoProducto(request.getIdUsuario(), request.getIdProducto())) {
            throw new AppExceptions.BadRequestException("El usuario debe comprar el producto para dejar una reseña");
        }
        
        Resena entity = resenaMapper.toEntity(request);
        entity = resenaRepository.save(entity);
        return resenaMapper.toResponse(entity);
    }

    @Override
    public ResenaDto updateResena(Long id, ResenaRequestDto request) {
        Resena existing = resenaRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Resena no encontrado"));
        // TODO: Actualizacion manual requerida
        return resenaMapper.toResponse(existing);
    }

    @Override
    public void deleteResena(Long id) {
        if (!resenaRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("Resena no encontrado");
        }
        resenaRepository.deleteById(id);
    }
}
