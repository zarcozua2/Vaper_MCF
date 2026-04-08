package tfg.vaperMCF.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tfg.vaperMCF.model.Direccion;

@Repository
public interface DireccionRepository extends JpaRepository<Direccion, Long>{
	List<Direccion> findByUsuarioIdUsuario(Integer idUsuario);
}
