package tfg.vaperMCF.service;

import java.util.List;
import tfg.vaperMCF.dto.response.DetalleListaDeseadosDto;



public interface DetalleListaDeseadosService {
    DetalleListaDeseadosDto getDetalleListaDeseadosById(Long id);
    List<DetalleListaDeseadosDto> getAllDetalleListaDeseadoss();
    DetalleListaDeseadosDto createDetalleListaDeseados(DetalleListaDeseadosDto request);
    DetalleListaDeseadosDto updateDetalleListaDeseados(Long id, DetalleListaDeseadosDto request);
    void deleteDetalleListaDeseados(Long id);
}
