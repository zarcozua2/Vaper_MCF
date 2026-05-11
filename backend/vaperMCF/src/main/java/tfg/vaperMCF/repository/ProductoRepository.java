package tfg.vaperMCF.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import tfg.vaperMCF.model.Producto;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, Long> {
	List<Producto> findByCategoriaIdCategoria(Long idCategoria);

	@Query("SELECT p FROM Producto p LEFT JOIN FETCH p.resenas WHERE p.idProducto = :id")
	Optional<Producto> findByIdWithResenas(@Param("id") Long id);

	@Query("SELECT DISTINCT p FROM Producto p LEFT JOIN FETCH p.resenas")
	List<Producto> findAllWithResenas();
}
