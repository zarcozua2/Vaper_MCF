package tfg.vaperMCF.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tfg.vaperMCF.model.ListaDeseados;

@Repository
public interface ListaDeseadosRepository extends JpaRepository <ListaDeseados, Long>{
	Optional<ListaDeseados> findByUsuarioIdUsuario(Integer idUsuario);
}
