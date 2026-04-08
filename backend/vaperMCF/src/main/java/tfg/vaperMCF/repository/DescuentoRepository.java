package tfg.vaperMCF.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tfg.vaperMCF.model.Descuento;

@Repository
public interface DescuentoRepository extends JpaRepository <Descuento, Long>{
	Optional<Descuento> findByCodigo(String codigo);
}
