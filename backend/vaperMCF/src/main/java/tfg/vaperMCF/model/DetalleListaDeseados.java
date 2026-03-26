package tfg.vaperMCF.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "detalle_lista_deseados")
public class DetalleListaDeseados {

	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_detalle_lista_deseados")
    private Long idDetalleListaDeseados;
	
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_lista_deseados", nullable = false)
    private ListaDeseados listaDeseados;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_producto", nullable = false)
    private Producto producto;

    @Column(name = "fecha_agregado")
    private LocalDateTime fechaAgregado;

    public DetalleListaDeseados() {
        this.fechaAgregado = LocalDateTime.now();
    }

    public DetalleListaDeseados(ListaDeseados listaDeseados, Producto producto) {
        this();
        this.listaDeseados = listaDeseados;
        this.producto = producto;
    }

	public Long getIdDetalleListaDeseados() {
		return idDetalleListaDeseados;
	}

	public void setIdDetalleListaDeseados(Long idDetalleListaDeseados) {
		this.idDetalleListaDeseados = idDetalleListaDeseados;
	}

	public ListaDeseados getListaDeseados() {
		return listaDeseados;
	}

	public void setListaDeseados(ListaDeseados listaDeseados) {
		this.listaDeseados = listaDeseados;
	}

	public Producto getProducto() {
		return producto;
	}

	public void setProducto(Producto producto) {
		this.producto = producto;
	}

	public LocalDateTime getFechaAgregado() {
		return fechaAgregado;
	}

	public void setFechaAgregado(LocalDateTime fechaAgregado) {
		this.fechaAgregado = fechaAgregado;
	}
    
    
}
