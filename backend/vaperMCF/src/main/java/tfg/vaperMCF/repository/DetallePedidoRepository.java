package tfg.vaperMCF.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tfg.vaperMCF.model.DetallePedido;

@Repository
public interface DetallePedidoRepository extends JpaRepository <DetallePedido, Long> {
	List<DetallePedido> findByPedidoIdPedido(Long idPedido);
}
