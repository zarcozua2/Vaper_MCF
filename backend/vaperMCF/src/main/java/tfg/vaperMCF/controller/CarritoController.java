package tfg.vaperMCF.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tfg.vaperMCF.dto.response.CarritoDto;

import tfg.vaperMCF.service.CarritoService;

import java.util.List;

@RestController
@RequestMapping("/api/carritos")
public class CarritoController {

    @Autowired
    private CarritoService carritoService;

    @GetMapping("/{id}")
    public ResponseEntity<CarritoDto> getCarritoById(@PathVariable Long id) {
        return ResponseEntity.ok(carritoService.getCarritoById(id));
    }

    @GetMapping
    public ResponseEntity<List<CarritoDto>> getAllCarritos() {
        return ResponseEntity.ok(carritoService.getAllCarritos());
    }

    @PostMapping
    public ResponseEntity<CarritoDto> createCarrito(@RequestBody CarritoDto request) {
        return new ResponseEntity<>(carritoService.createCarrito(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CarritoDto> updateCarrito(@PathVariable Long id, @RequestBody CarritoDto request) {
        return ResponseEntity.ok(carritoService.updateCarrito(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCarrito(@PathVariable Long id) {
        carritoService.deleteCarrito(id);
        return ResponseEntity.noContent().build();
    }
}
