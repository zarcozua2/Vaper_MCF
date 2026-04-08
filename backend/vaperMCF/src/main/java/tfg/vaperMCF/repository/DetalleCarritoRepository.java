package tfg.vaperMCF.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tfg.vaperMCF.model.DetalleCarrito;

@Repository
public interface DetalleCarritoRepository extends JpaRepository <DetalleCarrito, Long>{
	List<DetalleCarrito> findByCarritoIdCarrito(Integer idCarrito);
}
