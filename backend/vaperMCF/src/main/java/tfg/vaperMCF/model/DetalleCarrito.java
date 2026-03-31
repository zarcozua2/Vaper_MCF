package tfg.vaperMCF.model;

import jakarta.persistence.*;

@Entity
@Table(name = "detalle_carrito")
public class DetalleCarrito {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_detalle_carrito")
    private Integer idDetalleCarrito;

    // Relación Muchos a Uno con Carritos
    @ManyToOne
    @JoinColumn(name = "carrito_id")
    private Carrito carrito;

    // Relación Muchos a Uno con Productos
    @ManyToOne
    @JoinColumn(name = "producto_id")
    private Producto producto;

    @Column(name = "cantidad")
    private Integer cantidad;

    public DetalleCarrito() {
    }

    public DetalleCarrito(Carrito carrito, Producto producto, Integer cantidad) {
        this.carrito = carrito;
        this.producto = producto;
        this.cantidad = cantidad;
    }

    public Integer getIdDetalleCarrito() {
        return idDetalleCarrito;
    }

    public void setIdDetalleCarrito(Integer idDetalleCarrito) {
        this.idDetalleCarrito = idDetalleCarrito;
    }

    public Carrito getCarrito() {
        return carrito;
    }

    public void setCarrito(Carrito carrito) {
        this.carrito = carrito;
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

    @Override
    public String toString() {
        return "DetallesCarrito{" +
                "idDetalleCarrito=" + idDetalleCarrito +
                // Imprimimos solo los IDs para evitar bucles infinitos en consola
                ", carrito=" + (carrito != null ? carrito.getIdCarrito() : "null") +
                ", producto=" + (producto != null ? producto.getIdProducto() : "null") +
                ", cantidad=" + cantidad +
                '}';
    }
}

