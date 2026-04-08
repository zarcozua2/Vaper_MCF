package tfg.vaperMCF.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tfg.vaperMCF.model.Envio;

@Repository
public interface EnvioRepository extends JpaRepository<Envio, Long>{
	Optional<Envio> findByPedidoIdPedido(Long idPedido);
}
