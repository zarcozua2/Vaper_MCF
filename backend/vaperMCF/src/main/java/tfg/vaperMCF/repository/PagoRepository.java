package tfg.vaperMCF.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tfg.vaperMCF.model.Pago;

@Repository
public interface PagoRepository extends JpaRepository<Pago, Long>{
	Optional<Pago> findByPedidoIdPedido(Long idPedido);
}
