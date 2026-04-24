package tfg.vaperMCF.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tfg.vaperMCF.model.Pedido;

@Repository
public interface PedidoRepository extends JpaRepository<Pedido, Long>{
	List<Pedido> findByUsuarioIdUsuario(Long idUsuario);
	
	@org.springframework.data.jpa.repository.Query("SELECT COUNT(p) > 0 FROM Pedido p JOIN p.detalles d WHERE p.usuario.idUsuario = :idUsuario AND d.producto.idProducto = :idProducto")
    boolean hasUsuarioCompradoProducto(@org.springframework.data.repository.query.Param("idUsuario") Long idUsuario, @org.springframework.data.repository.query.Param("idProducto") Long idProducto);
}
