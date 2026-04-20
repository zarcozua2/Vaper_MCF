package tfg.vaperMCF.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tfg.vaperMCF.dto.response.DireccionDto;
import tfg.vaperMCF.dto.request.DireccionRequestDto;
import tfg.vaperMCF.service.DireccionService;

import java.util.List;

@RestController
@RequestMapping("/api/direcciones")
public class DireccionController {

    @Autowired
    private DireccionService direccionService;

    @GetMapping("/{id}")
    public ResponseEntity<DireccionDto> getDireccionById(@PathVariable Long id) {
        return ResponseEntity.ok(direccionService.getDireccionById(id));
    }

    @GetMapping
    public ResponseEntity<List<DireccionDto>> getAllDireccions() {
        return ResponseEntity.ok(direccionService.getAllDireccions());
    }

    @PostMapping
    public ResponseEntity<DireccionDto> createDireccion(@RequestBody DireccionRequestDto request) {
        return new ResponseEntity<>(direccionService.createDireccion(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DireccionDto> updateDireccion(@PathVariable Long id, @RequestBody DireccionRequestDto request) {
        return ResponseEntity.ok(direccionService.updateDireccion(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDireccion(@PathVariable Long id) {
        direccionService.deleteDireccion(id);
        return ResponseEntity.noContent().build();
    }
}
