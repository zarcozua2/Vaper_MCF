package tfg.vaperMCF.service;

import java.util.List;
import tfg.vaperMCF.dto.response.CarritoDto;



public interface CarritoService {
    CarritoDto getCarritoById(Long id);
    List<CarritoDto> getAllCarritos();
    CarritoDto createCarrito(CarritoDto request);
    CarritoDto updateCarrito(Long id, CarritoDto request);
    void deleteCarrito(Long id);
}
