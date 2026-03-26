package tfg.vaperMCF.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "envio")
public class Envio {

	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_envio")
    private Long idEnvio;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_pedido", nullable = false)
    private Pedido pedido;

  //Correos, SEUR, GLS
    @Column(name = "empresa_transporte")
    private String empresaTransporte; 

    @Column(name = "numero_seguimiento")
    private String numeroSeguimiento;
    
 // EN_TRANSITO, ENTREGADO, PENDIENTE
    @Column(name = "estado_actual")
    private String estadoActual; 

    @Column(name = "fecha_estimada_entrega")
    private LocalDateTime fechaEstimadaEntrega;


    public Envio() {
    //CALCULAR EN EL PAQUETE DE SERVICIO LA FECHA ESTIMADA DE ENTREGA
    	//Y LLAMAR AQUI AL METODO
    }

    public Envio(Pedido pedido, String empresaTransporte, String numeroSeguimiento, String estadoActual, LocalDateTime fechaEstimadaEntrega) {
        this.pedido = pedido;
        this.empresaTransporte = empresaTransporte;
        this.numeroSeguimiento = numeroSeguimiento;
        this.estadoActual = estadoActual;
        this.fechaEstimadaEntrega = fechaEstimadaEntrega;
    }

	public Long getIdEnvio() {
		return idEnvio;
	}

	public void setIdEnvio(Long idEnvio) {
		this.idEnvio = idEnvio;
	}

	public Pedido getPedido() {
		return pedido;
	}

	public void setPedido(Pedido pedido) {
		this.pedido = pedido;
	}

	public String getEmpresaTransporte() {
		return empresaTransporte;
	}

	public void setEmpresaTransporte(String empresaTransporte) {
		this.empresaTransporte = empresaTransporte;
	}

	public String getNumeroSeguimiento() {
		return numeroSeguimiento;
	}

	public void setNumeroSeguimiento(String numeroSeguimiento) {
		this.numeroSeguimiento = numeroSeguimiento;
	}

	public String getEstadoActual() {
		return estadoActual;
	}

	public void setEstadoActual(String estadoActual) {
		this.estadoActual = estadoActual;
	}

	public LocalDateTime getFechaEstimadaEntrega() {
		return fechaEstimadaEntrega;
	}

	public void setFechaEstimadaEntrega(LocalDateTime fechaEstimadaEntrega) {
		this.fechaEstimadaEntrega = fechaEstimadaEntrega;
	}	
    
    
}
