package tfg.vaperMCF.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tfg.vaperMCF.dto.response.CarritoDto;
import tfg.vaperMCF.exception.AppExceptions;
import tfg.vaperMCF.mapper.CarritoMapper;
import tfg.vaperMCF.model.Carrito;
import tfg.vaperMCF.repository.CarritoRepository;
import tfg.vaperMCF.service.CarritoService;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CarritoServiceImpl implements CarritoService {

    @Autowired
    private CarritoRepository carritoRepository;
    
    @Autowired
    private CarritoMapper carritoMapper;

    @Override
    public CarritoDto getCarritoById(Long id) {
        Carrito carrito = carritoRepository.findById(id).orElse(null);

        if (carrito == null) {
            throw new AppExceptions.ResourceNotFoundException("No hay objetos en el carrito o no ha sido creado");
        }

        CarritoDto carritoTraducido = carritoMapper.toResponse(carrito);
       
        return carritoTraducido;
    }

    @Override
    public List<CarritoDto> getAllCarritos() {
        List<Carrito> entities = (List<Carrito>) carritoRepository.findAll();
        return entities.stream()
                .map(e -> carritoMapper.toResponse(e))
                .collect(Collectors.toList());
    }

    @Override
    public CarritoDto createCarrito(CarritoDto request) {
        throw new UnsupportedOperationException("Faltan RequestDto o Mapper para crear");
    }

    @Override
    public CarritoDto updateCarrito(Long id, CarritoDto request) {
        Carrito existing = carritoRepository.findById(id)
                .orElseThrow(() -> new AppExceptions.ResourceNotFoundException("Carrito no encontrado"));
        // TODO: Actualizacion manual requerida
        return carritoMapper.toResponse(existing);
    }

    @Override
    public void deleteCarrito(Long id) {
        if (!carritoRepository.existsById(id)) {
            throw new AppExceptions.ResourceNotFoundException("Carrito no encontrado");
        }
        carritoRepository.deleteById(id);
    }
}
