package tfg.vaperMCF.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tfg.vaperMCF.model.DetalleListaDeseados;

@Repository
public interface DetalleListaDeseadosRepository extends JpaRepository <DetalleListaDeseados, Long>{
	List<DetalleListaDeseados> findByListaDeseadosIdListaDeseados(Long idListaDeseados);
}
