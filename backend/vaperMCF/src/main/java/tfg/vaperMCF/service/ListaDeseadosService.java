package tfg.vaperMCF.service;

import java.util.List;
import tfg.vaperMCF.dto.response.ListaDeseadosDto;



public interface ListaDeseadosService {
    ListaDeseadosDto getListaDeseadosById(Long id);
    List<ListaDeseadosDto> getAllListaDeseadoss();
    ListaDeseadosDto createListaDeseados(ListaDeseadosDto request);
    ListaDeseadosDto updateListaDeseados(Long id, ListaDeseadosDto request);
    void deleteListaDeseados(Long id);
    void addProducto(Long idLista, Long idProducto);
    void removeProducto(Long idLista, Long idProducto);
}
