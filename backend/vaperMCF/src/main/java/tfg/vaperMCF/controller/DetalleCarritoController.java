package tfg.vaperMCF.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tfg.vaperMCF.dto.response.DetalleCarritoDto;
import tfg.vaperMCF.dto.request.DetalleCarritoRequestDto;
import tfg.vaperMCF.service.DetalleCarritoService;

import java.util.List;

@RestController
@RequestMapping("/api/detalles-carrito")
public class DetalleCarritoController {

    @Autowired
    private DetalleCarritoService detallecarritoService;

    @GetMapping("/{id}")
    public ResponseEntity<DetalleCarritoDto> getDetalleCarritoById(@PathVariable Long id) {
        return ResponseEntity.ok(detallecarritoService.getDetalleCarritoById(id));
    }

    @GetMapping
    public ResponseEntity<List<DetalleCarritoDto>> getAllDetalleCarritos() {
        return ResponseEntity.ok(detallecarritoService.getAllDetalleCarritos());
    }

    @PostMapping
    public ResponseEntity<DetalleCarritoDto> createDetalleCarrito(@RequestBody DetalleCarritoRequestDto request) {
        return new ResponseEntity<>(detallecarritoService.createDetalleCarrito(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DetalleCarritoDto> updateDetalleCarrito(@PathVariable Long id, @RequestBody DetalleCarritoRequestDto request) {
        return ResponseEntity.ok(detallecarritoService.updateDetalleCarrito(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDetalleCarrito(@PathVariable Long id) {
        detallecarritoService.deleteDetalleCarrito(id);
        return ResponseEntity.noContent().build();
    }
}
