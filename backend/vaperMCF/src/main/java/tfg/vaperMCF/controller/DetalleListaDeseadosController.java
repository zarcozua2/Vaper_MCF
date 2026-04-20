package tfg.vaperMCF.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tfg.vaperMCF.dto.response.DetalleListaDeseadosDto;

import tfg.vaperMCF.service.DetalleListaDeseadosService;

import java.util.List;

@RestController
@RequestMapping("/api/detalles-lista-deseados")
public class DetalleListaDeseadosController {

    @Autowired
    private DetalleListaDeseadosService detallelistadeseadosService;

    @GetMapping("/{id}")
    public ResponseEntity<DetalleListaDeseadosDto> getDetalleListaDeseadosById(@PathVariable Long id) {
        return ResponseEntity.ok(detallelistadeseadosService.getDetalleListaDeseadosById(id));
    }

    @GetMapping
    public ResponseEntity<List<DetalleListaDeseadosDto>> getAllDetalleListaDeseadoss() {
        return ResponseEntity.ok(detallelistadeseadosService.getAllDetalleListaDeseadoss());
    }

    @PostMapping
    public ResponseEntity<DetalleListaDeseadosDto> createDetalleListaDeseados(@RequestBody DetalleListaDeseadosDto request) {
        return new ResponseEntity<>(detallelistadeseadosService.createDetalleListaDeseados(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DetalleListaDeseadosDto> updateDetalleListaDeseados(@PathVariable Long id, @RequestBody DetalleListaDeseadosDto request) {
        return ResponseEntity.ok(detallelistadeseadosService.updateDetalleListaDeseados(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDetalleListaDeseados(@PathVariable Long id) {
        detallelistadeseadosService.deleteDetalleListaDeseados(id);
        return ResponseEntity.noContent().build();
    }
}
