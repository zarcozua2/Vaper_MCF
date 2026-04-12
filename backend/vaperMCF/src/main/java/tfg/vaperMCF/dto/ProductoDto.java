package tfg.vaperMCF.dto;

/**
 * DTO de respuesta para Producto.
 * Se usa en el endpoint GET /api/productos para no exponer relaciones lazy
 * ni campos internos que el frontend no necesita.
 *
 * Campos alineados con lo que espera el script.js del frontend:
 *   idProducto, nombre, descripcion, precio, imageUrl, stock, categoria
 */
public class ProductoDto {

    private Long   idProducto;
    private String nombre;
    private String descripcion;
    private Double precio;
    private String imageUrl;
    private Integer stock;

    // Solo enviamos el nombre de la categoría al frontend
    private CategoriaDto categoria;

    // -------------------------
    //  Constructor vacío
    // -------------------------
    public ProductoDto() {}

    // -------------------------
    //  Getters y Setters
    // -------------------------
    public Long getIdProducto()               { return idProducto; }
    public void setIdProducto(Long id)        { this.idProducto = id; }

    public String getNombre()                 { return nombre; }
    public void setNombre(String nombre)      { this.nombre = nombre; }

    public String getDescripcion()            { return descripcion; }
    public void setDescripcion(String d)      { this.descripcion = d; }

    public Double getPrecio()                 { return precio; }
    public void setPrecio(Double precio)      { this.precio = precio; }

    public String getImageUrl()               { return imageUrl; }
    public void setImageUrl(String url)       { this.imageUrl = url; }

    public Integer getStock()                 { return stock; }
    public void setStock(Integer stock)       { this.stock = stock; }

    public CategoriaDto getCategoria()        { return categoria; }
    public void setCategoria(CategoriaDto c)  { this.categoria = c; }

    // -------------------------
    //  DTO anidado de Categoria
    // -------------------------
    public static class CategoriaDto {
        private Long   idCategoria;
        private String nombreCategoria;

        public CategoriaDto() {}
        public CategoriaDto(Long id, String nombre) {
            this.idCategoria     = id;
            this.nombreCategoria = nombre;
        }

        public Long   getIdCategoria()              { return idCategoria; }
        public void   setIdCategoria(Long id)       { this.idCategoria = id; }
        public String getNombreCategoria()          { return nombreCategoria; }
        public void   setNombreCategoria(String n)  { this.nombreCategoria = n; }
    }
}
