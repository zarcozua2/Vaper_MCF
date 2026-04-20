package tfg.vaperMCF.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tfg.vaperMCF.dto.response.DescuentoDto;
import tfg.vaperMCF.dto.request.DescuentoRequestDto;
import tfg.vaperMCF.service.DescuentoService;

import java.util.List;

@RestController
@RequestMapping("/api/descuentos")
public class DescuentoController {

    @Autowired
    private DescuentoService descuentoService;

    @GetMapping("/{id}")
    public ResponseEntity<DescuentoDto> getDescuentoById(@PathVariable Long id) {
        return ResponseEntity.ok(descuentoService.getDescuentoById(id));
    }

    @GetMapping
    public ResponseEntity<List<DescuentoDto>> getAllDescuentos() {
        return ResponseEntity.ok(descuentoService.getAllDescuentos());
    }

    @PostMapping
    public ResponseEntity<DescuentoDto> createDescuento(@RequestBody DescuentoRequestDto request) {
        return new ResponseEntity<>(descuentoService.createDescuento(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DescuentoDto> updateDescuento(@PathVariable Long id, @RequestBody DescuentoRequestDto request) {
        return ResponseEntity.ok(descuentoService.updateDescuento(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDescuento(@PathVariable Long id) {
        descuentoService.deleteDescuento(id);
        return ResponseEntity.noContent().build();
    }
}
