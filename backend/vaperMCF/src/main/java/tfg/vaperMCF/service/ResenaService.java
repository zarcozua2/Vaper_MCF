package tfg.vaperMCF.service;

import java.util.List;
import tfg.vaperMCF.dto.response.ResenaDto;
import tfg.vaperMCF.dto.request.ResenaRequestDto;

public interface ResenaService {
    ResenaDto getResenaById(Long id);
    List<ResenaDto> getAllResenas();
    List<ResenaDto> getResenasByProducto(Long idProducto);
    boolean existeResenaDeUsuarioParaProducto(Long idUsuario, Long idProducto);
    ResenaDto createResena(ResenaRequestDto request);
    ResenaDto updateResena(Long id, ResenaRequestDto request);
    void deleteResena(Long id);
}
