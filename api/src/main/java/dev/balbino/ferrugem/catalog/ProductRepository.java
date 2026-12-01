package dev.balbino.ferrugem.catalog;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query("select distinct p from Product p left join fetch p.variants where p.active = true")
    List<Product> findAllActiveWithVariants();

    @Query("select distinct p from Product p left join fetch p.variants")
    List<Product> findAllWithVariants();

    @Query("select p from Product p left join fetch p.variants where p.slug = :slug")
    Optional<Product> findBySlugWithVariants(@Param("slug") String slug);

    boolean existsBySlug(String slug);
}
