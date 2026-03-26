package tfg.vaperMCF.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "lista_deseados")
public class ListaDeseados {

	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_lista_deseados")
    private Long idListaDeseados;
	
	@OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_usuario", nullable = false, unique = true)
    private Usuario usuario;

    @Column(name = "fecha_creacion")
    private LocalDateTime fechaCreacion;

    @OneToMany(mappedBy = "listaDeseados", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DetalleListaDeseados> detalles = new ArrayList<>();

    public ListaDeseados() {
        this.fechaCreacion = LocalDateTime.now();
    }

    public ListaDeseados(Usuario usuario) {
        this();
        this.usuario = usuario;
    }

	public Long getIdListaDeseados() {
		return idListaDeseados;
	}

	public void setIdListaDeseados(Long idListaDeseados) {
		this.idListaDeseados = idListaDeseados;
	}

	public Usuario getUsuario() {
		return usuario;
	}

	public void setUsuario(Usuario usuario) {
		this.usuario = usuario;
	}

	public LocalDateTime getFechaCreacion() {
		return fechaCreacion;
	}

	public void setFechaCreacion(LocalDateTime fechaCreacion) {
		this.fechaCreacion = fechaCreacion;
	}

	public List<DetalleListaDeseados> getDetalles() {
		return detalles;
	}

	public void setDetalles(List<DetalleListaDeseados> detalles) {
		this.detalles = detalles;
	}
    
    
}
