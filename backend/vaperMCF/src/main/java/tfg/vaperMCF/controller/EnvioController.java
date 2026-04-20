package tfg.vaperMCF.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tfg.vaperMCF.dto.response.EnvioDto;
import tfg.vaperMCF.dto.request.EnvioRequestDto;
import tfg.vaperMCF.service.EnvioService;

import java.util.List;

@RestController
@RequestMapping("/api/envios")
public class EnvioController {

    @Autowired
    private EnvioService envioService;

    @GetMapping("/{id}")
    public ResponseEntity<EnvioDto> getEnvioById(@PathVariable Long id) {
        return ResponseEntity.ok(envioService.getEnvioById(id));
    }

    @GetMapping
    public ResponseEntity<List<EnvioDto>> getAllEnvios() {
        return ResponseEntity.ok(envioService.getAllEnvios());
    }

    @PostMapping
    public ResponseEntity<EnvioDto> createEnvio(@RequestBody EnvioRequestDto request) {
        return new ResponseEntity<>(envioService.createEnvio(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<EnvioDto> updateEnvio(@PathVariable Long id, @RequestBody EnvioRequestDto request) {
        return ResponseEntity.ok(envioService.updateEnvio(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEnvio(@PathVariable Long id) {
        envioService.deleteEnvio(id);
        return ResponseEntity.noContent().build();
    }
}
