package tfg.vaperMCF.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "descuento")
public class Descuento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_descuento")
    private Integer idDescuento;

    @Column(name = "codigo", unique = true)
    private String codigo;
    
    //FIJO, PORCENTAJE

    @Column(name = "tipo")
    private String tipo;

    @Column(name = "valor")
    private Double valor;

    @Column(name = "fecha_expiracion")
    @Temporal(TemporalType.DATE)
    private LocalDateTime fechaExpiracion;

    @Column(name = "uso_maximo")
    private Integer usoMaximo;
    
    @OneToMany(mappedBy = "descuento")
    private List<Pedido> pedidos = new ArrayList<>();

    public Descuento() {
    }

    public Descuento(String tipo, Double valor, LocalDateTime fechaExpiracion, Integer usoMaximo) {
        this.tipo = tipo;
        this.valor = valor;
        this.fechaExpiracion = fechaExpiracion;
        this.usoMaximo = usoMaximo;
    }

    public Integer getIdDescuento() {
        return idDescuento;
    }

    public void setIdDescuento(Integer idDescuento) {
        this.idDescuento = idDescuento;
    }

    public String getCodigo() {
        return codigo;
    }

    public void setCodigo(String codigo) {
        this.codigo = codigo;
    }

    public String getTipo() {
        return tipo;
    }

    public void setTipo(String tipo) {
        this.tipo = tipo;
    }

    public Double getValor() {
        return valor;
    }

    public void setValor(Double valor) {
        this.valor = valor;
    }

    public LocalDateTime getFechaExpiracion() {
        return fechaExpiracion;
    }

    public void setFechaExpiracion(LocalDateTime fechaExpiracion) {
        this.fechaExpiracion = fechaExpiracion;
    }

    public Integer getUsoMaximo() {
        return usoMaximo;
    }

    public void setUsoMaximo(Integer usoMaximo) {
        this.usoMaximo = usoMaximo;
    }

    @Override
    public String toString() {
        return "Cupones{" +
                "idCupon=" + idDescuento +
                ", codigo='" + codigo + '\'' +
                ", tipo='" + tipo + '\'' +
                ", valor=" + valor +
                ", fechaExpiracion=" + fechaExpiracion +
                ", usoMaximo=" + usoMaximo +
                '}';
    }
}

