package tfg.vaperMCF.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tfg.vaperMCF.dto.response.PedidoDto;
import tfg.vaperMCF.dto.request.PedidoRequestDto;
import tfg.vaperMCF.service.PedidoService;

import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {

    @Autowired
    private PedidoService pedidoService;
    
    @Autowired
    private tfg.vaperMCF.service.FacturaService facturaService;

    @GetMapping("/{id}")
    public ResponseEntity<PedidoDto> getPedidoById(@PathVariable Long id) {
        return ResponseEntity.ok(pedidoService.getPedidoById(id));
    }

    @GetMapping("/{id}/factura")
    public ResponseEntity<byte[]> descargarFactura(@PathVariable Long id) {
        PedidoDto pedido = pedidoService.getPedidoById(id);
        byte[] pdf = facturaService.generarFacturaPdf(pedido);
        
        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.setContentType(org.springframework.http.MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("filename", "factura_" + id + ".pdf");
        
        return new ResponseEntity<>(pdf, headers, HttpStatus.OK);
    }

    @GetMapping
    public ResponseEntity<List<PedidoDto>> getAllPedidos() {
        return ResponseEntity.ok(pedidoService.getAllPedidos());
    }

    @PostMapping
    public ResponseEntity<?> createPedido(@RequestBody PedidoRequestDto request) {
        if (!tfg.vaperMCF.util.Validadores.isDniNieValido(request.getDni())) {
            return ResponseEntity.badRequest().body("{\"mensaje\": \"El DNI/NIE de facturación no es válido\"}");
        }
        if (!tfg.vaperMCF.util.Validadores.isCodigoPostalValido(request.getCodigoPostalEnvio())) {
            return ResponseEntity.badRequest().body("{\"mensaje\": \"El Código Postal de envío no es válido\"}");
        }
        if (!tfg.vaperMCF.util.Validadores.isTarjetaCreditoValida(request.getTarjetaCredito())) {
            return ResponseEntity.badRequest().body("{\"mensaje\": \"La Tarjeta de Crédito no es válida\"}");
        }
        
        return new ResponseEntity<>(pedidoService.createPedido(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PedidoDto> updatePedido(@PathVariable Long id, @RequestBody PedidoRequestDto request) {
        return ResponseEntity.ok(pedidoService.updatePedido(id, request));
    }

    @PostMapping("/{id}/enviar-resumen")
    public ResponseEntity<Void> enviarResumen(@PathVariable Long id) {
        pedidoService.enviarResumenPorEmail(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/avanzar-estado-envio")
    public ResponseEntity<PedidoDto> avanzarEstadoEnvio(@PathVariable Long id) {
        return ResponseEntity.ok(pedidoService.avanzarEstadoEnvio(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePedido(@PathVariable Long id) {
        pedidoService.deletePedido(id);
        return ResponseEntity.noContent().build();
    }
}
