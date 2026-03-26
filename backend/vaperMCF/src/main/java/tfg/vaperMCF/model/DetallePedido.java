package tfg.vaperMCF.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "detalle_pedido")
public class DetallePedido {
	
	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_detalle_pedido")
    private Long idDetallePedido;
	
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "id_pedido", nullable = false)
	private Pedido pedido;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "id_producto", nullable = false)
	private Producto producto;
    
    @Column(nullable = false)
    private Integer cantidad;

    
    @Column(name = "precio_unitario_fijo", nullable = false)
    private BigDecimal precioUnitarioFijo;
    
    public DetallePedido() {
    }

    public DetallePedido(Pedido pedido, Producto producto, Integer cantidad) {
        this.pedido = pedido;
        this.producto = producto;
        this.cantidad = cantidad;
        this.precioUnitarioFijo = producto.getPrecio();
    }
    
    public BigDecimal getSubtotal() {
        if (precioUnitarioFijo == null || cantidad == null) return BigDecimal.ZERO;
        return precioUnitarioFijo.multiply(new BigDecimal(cantidad));
    }

	public Long getIdDetallePedido() {
		return idDetallePedido;
	}

	public void setIdDetallePedido(Long idDetallePedido) {
		this.idDetallePedido = idDetallePedido;
	}

	public Pedido getPedido() {
		return pedido;
	}

	public void setPedido(Pedido pedido) {
		this.pedido = pedido;
	}

	public Producto getProducto() {
		return producto;
	}

	public void setProducto(Producto producto) {
		this.producto = producto;
	}

	public Integer getCantidad() {
		return cantidad;
	}

	public void setCantidad(Integer cantidad) {
		this.cantidad = cantidad;
	}

	public BigDecimal getPrecioUnitarioFijo() {
		return precioUnitarioFijo;
	}

	public void setPrecioUnitarioFijo(BigDecimal precioUnitarioFijo) {
		this.precioUnitarioFijo = precioUnitarioFijo;
	}
    
    
}
