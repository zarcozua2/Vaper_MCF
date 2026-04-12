package tfg.vaperMCF.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tfg.vaperMCF.dto.ProductoDto;
import tfg.vaperMCF.dto.ProductoDto.CategoriaDto;
import tfg.vaperMCF.model.Producto;
import tfg.vaperMCF.repository.ProductoRepository;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Controlador REST para Producto.
 *
 * Endpoints disponibles:
 *   GET  /api/productos          → lista todos los productos
 *   GET  /api/productos/{id}     → devuelve un producto por ID
 *   GET  /api/productos/categoria/{idCategoria} → filtra por categoría
 */
@RestController
@RequestMapping("/api/productos")
@CrossOrigin(origins = "*")   // Permite peticiones desde el frontend (cualquier origen)
public class ProductoController {

    private final ProductoRepository productoRepository;

    // Spring inyecta el repositorio automáticamente (inyección por constructor)
    public ProductoController(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    // ----------------------------------------------------------------
    // GET /api/productos
    // Devuelve la lista completa de productos como DTOs.
    // El DTO evita serializar las relaciones lazy (resenas, etc.)
    // ----------------------------------------------------------------
    @GetMapping
    public List<ProductoDto> listarTodos() {
        return productoRepository.findAll()
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    // ----------------------------------------------------------------
    // GET /api/productos/{id}
    // Devuelve un producto concreto o 404 si no existe.
    // ----------------------------------------------------------------
    @GetMapping("/{id}")
    public ResponseEntity<ProductoDto> obtenerPorId(@PathVariable Long id) {
        Optional<Producto> opt = productoRepository.findById(id);
        return opt.map(p -> ResponseEntity.ok(toDto(p)))
                  .orElse(ResponseEntity.notFound().build());
    }

    // ----------------------------------------------------------------
    // GET /api/productos/categoria/{idCategoria}
    // Devuelve los productos de una categoría concreta.
    // ----------------------------------------------------------------
    @GetMapping("/categoria/{idCategoria}")
    public List<ProductoDto> listarPorCategoria(@PathVariable Long idCategoria) {
        return productoRepository.findByCategoriaIdCategoria(idCategoria)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    // ----------------------------------------------------------------
    // Método privado: convierte un Producto (entidad JPA) en ProductoDto
    // ----------------------------------------------------------------
    private ProductoDto toDto(Producto p) {
        ProductoDto dto = new ProductoDto();
        dto.setIdProducto(p.getIdProducto());
        dto.setNombre(p.getNombre());
        dto.setDescripcion(p.getDescripcion());
        // BigDecimal → Double para el JSON (el frontend usa Number)
        dto.setPrecio(p.getPrecio() != null ? p.getPrecio().doubleValue() : 0.0);
        dto.setImageUrl(p.getImageUrl());
        dto.setStock(p.getStock());

        // Incluimos solo id + nombre de la categoría (evita lazily-loaded collections)
        if (p.getCategoria() != null) {
            dto.setCategoria(new CategoriaDto(
                    p.getCategoria().getIdCategoria(),
                    p.getCategoria().getNombreCategoria()
            ));
        }
        return dto;
    }
}
