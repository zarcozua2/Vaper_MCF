package tfg.vaperMCF.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import tfg.vaperMCF.model.Producto;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

}
