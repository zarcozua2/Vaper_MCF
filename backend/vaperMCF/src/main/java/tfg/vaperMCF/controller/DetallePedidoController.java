package tfg.vaperMCF.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tfg.vaperMCF.dto.response.DetallePedidoDto;
import tfg.vaperMCF.dto.request.DetallePedidoRequestDto;
import tfg.vaperMCF.service.DetallePedidoService;

import java.util.List;

@RestController
@RequestMapping("/api/detalles-pedido")
public class DetallePedidoController {

    @Autowired
    private DetallePedidoService detallepedidoService;

    @GetMapping("/{id}")
    public ResponseEntity<DetallePedidoDto> getDetallePedidoById(@PathVariable Long id) {
        return ResponseEntity.ok(detallepedidoService.getDetallePedidoById(id));
    }

    @GetMapping
    public ResponseEntity<List<DetallePedidoDto>> getAllDetallePedidos() {
        return ResponseEntity.ok(detallepedidoService.getAllDetallePedidos());
    }

    @PostMapping
    public ResponseEntity<DetallePedidoDto> createDetallePedido(@RequestBody DetallePedidoRequestDto request) {
        return new ResponseEntity<>(detallepedidoService.createDetallePedido(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DetallePedidoDto> updateDetallePedido(@PathVariable Long id, @RequestBody DetallePedidoRequestDto request) {
        return ResponseEntity.ok(detallepedidoService.updateDetallePedido(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDetallePedido(@PathVariable Long id) {
        detallepedidoService.deleteDetallePedido(id);
        return ResponseEntity.noContent().build();
    }
}
