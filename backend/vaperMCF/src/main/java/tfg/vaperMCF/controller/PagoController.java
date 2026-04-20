package tfg.vaperMCF.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tfg.vaperMCF.dto.response.PagoDto;
import tfg.vaperMCF.dto.request.PagoRequestDto;
import tfg.vaperMCF.service.PagoService;

import java.util.List;

@RestController
@RequestMapping("/api/pagos")
public class PagoController {

    @Autowired
    private PagoService pagoService;

    @GetMapping("/{id}")
    public ResponseEntity<PagoDto> getPagoById(@PathVariable Long id) {
        return ResponseEntity.ok(pagoService.getPagoById(id));
    }

    @GetMapping
    public ResponseEntity<List<PagoDto>> getAllPagos() {
        return ResponseEntity.ok(pagoService.getAllPagos());
    }

    @PostMapping
    public ResponseEntity<PagoDto> createPago(@RequestBody PagoRequestDto request) {
        return new ResponseEntity<>(pagoService.createPago(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PagoDto> updatePago(@PathVariable Long id, @RequestBody PagoRequestDto request) {
        return ResponseEntity.ok(pagoService.updatePago(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePago(@PathVariable Long id) {
        pagoService.deletePago(id);
        return ResponseEntity.noContent().build();
    }
}
