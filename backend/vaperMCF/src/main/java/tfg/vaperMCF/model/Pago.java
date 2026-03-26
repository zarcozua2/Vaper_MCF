package tfg.vaperMCF.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "pago")
public class Pago {

	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_pago")
    private Long idPago;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_pedido", nullable = false)
    private Pedido pedido;
    
    //TARJETA, PAYPAL, TRANSFERENCIA
    @Column(name = "metodo_pago", nullable = false)
    private String metodoPago; 

    //COMPLETADO, PENDIENTE, FALLIDO
    @Column(nullable = false)
    private String estado; 

    @Column(name = "id_transaccion_externa")
    private String idTransaccionExterna;

    @Column(name = "fecha_pago")
    private LocalDateTime fechaPago;

    public Pago() {
        this.fechaPago = LocalDateTime.now();
    }

    public Pago(Pedido pedido, String metodoPago, String estado, String idTransaccionExterna) {
        this();
        this.pedido = pedido;
        this.metodoPago = metodoPago;
        this.estado = estado;
        this.idTransaccionExterna = idTransaccionExterna;
    }

	public Long getIdPago() {
		return idPago;
	}

	public void setIdPago(Long idPago) {
		this.idPago = idPago;
	}

	public Pedido getPedido() {
		return pedido;
	}

	public void setPedido(Pedido pedido) {
		this.pedido = pedido;
	}

	public String getMetodoPago() {
		return metodoPago;
	}

	public void setMetodoPago(String metodoPago) {
		this.metodoPago = metodoPago;
	}

	public String getEstado() {
		return estado;
	}

	public void setEstado(String estado) {
		this.estado = estado;
	}

	public String getIdTransaccionExterna() {
		return idTransaccionExterna;
	}

	public void setIdTransaccionExterna(String idTransaccionExterna) {
		this.idTransaccionExterna = idTransaccionExterna;
	}

	public LocalDateTime getFechaPago() {
		return fechaPago;
	}

	public void setFechaPago(LocalDateTime fechaPago) {
		this.fechaPago = fechaPago;
	}
    
    
}
