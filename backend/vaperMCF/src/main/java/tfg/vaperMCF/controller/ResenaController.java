package tfg.vaperMCF.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tfg.vaperMCF.dto.response.ResenaDto;
import tfg.vaperMCF.dto.request.ResenaRequestDto;
import tfg.vaperMCF.service.ResenaService;

import java.util.List;

@RestController
@RequestMapping("/api/resenas")
public class ResenaController {

    @Autowired
    private ResenaService resenaService;

    @GetMapping("/{id}")
    public ResponseEntity<ResenaDto> getResenaById(@PathVariable Long id) {
        return ResponseEntity.ok(resenaService.getResenaById(id));
    }

    @GetMapping
    public ResponseEntity<List<ResenaDto>> getAllResenas() {
        return ResponseEntity.ok(resenaService.getAllResenas());
    }

    /** Devuelve todas las reseñas de un producto concreto */
    @GetMapping("/producto/{idProducto}")
    public ResponseEntity<List<ResenaDto>> getResenasByProducto(@PathVariable Long idProducto) {
        return ResponseEntity.ok(resenaService.getResenasByProducto(idProducto));
    }

    @PostMapping
    public ResponseEntity<ResenaDto> createResena(@RequestBody ResenaRequestDto request) {
        return new ResponseEntity<>(resenaService.createResena(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResenaDto> updateResena(@PathVariable Long id, @RequestBody ResenaRequestDto request) {
        return ResponseEntity.ok(resenaService.updateResena(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteResena(@PathVariable Long id) {
        resenaService.deleteResena(id);
        return ResponseEntity.noContent().build();
    }
}
