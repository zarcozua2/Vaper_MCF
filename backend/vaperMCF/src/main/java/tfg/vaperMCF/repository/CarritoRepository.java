package tfg.vaperMCF.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import tfg.vaperMCF.model.Carrito;
import tfg.vaperMCF.model.ListaDeseados;

@Repository
public interface CarritoRepository extends JpaRepository <Carrito, Long>{
	Optional<Carrito> findByUsuarioIdUsuario(Integer idUsuario);
}
