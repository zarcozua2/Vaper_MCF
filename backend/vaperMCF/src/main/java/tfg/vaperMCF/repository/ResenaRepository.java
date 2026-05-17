package tfg.vaperMCF.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tfg.vaperMCF.model.Resena;

@Repository
public interface ResenaRepository extends JpaRepository<Resena, Long> {
	List<Resena> findByUsuarioIdUsuario(Long idUsuario);

	List<Resena> findByProductoIdProducto(Long idProducto);

	boolean existsByUsuarioIdUsuarioAndProductoIdProducto(Long idUsuario, Long idProducto);
}
