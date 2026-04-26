package tfg.vaperMCF.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tfg.vaperMCF.dto.response.ListaDeseadosDto;

import tfg.vaperMCF.service.ListaDeseadosService;

import java.util.List;

@RestController
@RequestMapping("/api/listas-deseados")
public class ListaDeseadosController {

    @Autowired
    private ListaDeseadosService listadeseadosService;

    @GetMapping("/{id}")
    public ResponseEntity<ListaDeseadosDto> getListaDeseadosById(@PathVariable Long id) {
        return ResponseEntity.ok(listadeseadosService.getListaDeseadosById(id));
    }

    @GetMapping
    public ResponseEntity<List<ListaDeseadosDto>> getAllListaDeseadoss() {
        return ResponseEntity.ok(listadeseadosService.getAllListaDeseadoss());
    }

    @PostMapping
    public ResponseEntity<ListaDeseadosDto> createListaDeseados(@RequestBody ListaDeseadosDto request) {
        return new ResponseEntity<>(listadeseadosService.createListaDeseados(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ListaDeseadosDto> updateListaDeseados(@PathVariable Long id, @RequestBody ListaDeseadosDto request) {
        return ResponseEntity.ok(listadeseadosService.updateListaDeseados(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteListaDeseados(@PathVariable Long id) {
        listadeseadosService.deleteListaDeseados(id);
        return ResponseEntity.noContent().build();
    }
    
    @PostMapping("/{idLista}/productos/{idProducto}")
    public ResponseEntity<Void> addProducto(@PathVariable Long idLista, @PathVariable Long idProducto) {
        listadeseadosService.addProducto(idLista, idProducto);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{idLista}/productos/{idProducto}")
    public ResponseEntity<Void> removeProducto(@PathVariable Long idLista, @PathVariable Long idProducto) {
        listadeseadosService.removeProducto(idLista, idProducto);
        return ResponseEntity.noContent().build();
    }
}
