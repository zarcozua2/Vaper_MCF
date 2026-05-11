package tfg.vaperMCF.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "producto")
public class Producto {

	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_producto")
    private Long idProducto;
	
	@ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_categoria", nullable = false)
	private Categoria categoria;

    @Column(nullable = false)
    private String nombre;

    @Column(columnDefinition = "TEXT")
    private String descripcion;

    @Column(nullable = false)
    private BigDecimal precio;
	
    @Column(name = "image_url")
    private String imageUrl;

    @Column(nullable = false)
    private Integer stock;
    
    @OneToMany(mappedBy = "producto", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Resena> resenas = new ArrayList<>();

    public Producto() {
    }

	public Producto(String nombre, String descripcion, BigDecimal precio, String imageUrl, Integer stock) {
		this.nombre = nombre;
		this.descripcion = descripcion;
		this.precio = precio;
		this.imageUrl = imageUrl;
		this.stock = stock;
	}
	
	public double getPromedioPuntuacion() {
		if (resenas == null || resenas.isEmpty()) {
			return 0.0;
		}
		double suma = resenas.stream()
				.filter(r -> r.getCalificacion() != null)
				.mapToInt(r -> r.getCalificacion())
				.average()
				.orElse(0.0);
		return Math.round(suma * 10.0) / 10.0;
	}

	public Long getIdProducto() {
		return idProducto;
	}

	public void setIdProducto(Long idProducto) {
		this.idProducto = idProducto;
	}

	public Categoria getCategoria() {
		return categoria;
	}

	public void setCategoria(Categoria categoria) {
		this.categoria = categoria;
	}

	public String getNombre() {
		return nombre;
	}

	public void setNombre(String nombre) {
		this.nombre = nombre;
	}

	public String getDescripcion() {
		return descripcion;
	}

	public void setDescripcion(String descripcion) {
		this.descripcion = descripcion;
	}

	public BigDecimal getPrecio() {
		return precio;
	}

	public void setPrecio(BigDecimal precio) {
		this.precio = precio;
	}

	public String getImageUrl() {
		return imageUrl;
	}

	public void setImageUrl(String imageUrl) {
		this.imageUrl = imageUrl;
	}

	public Integer getStock() {
		return stock;
	}

	public void setStock(Integer stock) {
		this.stock = stock;
	}

	public List<Resena> getResenas() {
		return resenas;
	}

	public void setResenas(List<Resena> resenas) {
		this.resenas = resenas;
	}

}