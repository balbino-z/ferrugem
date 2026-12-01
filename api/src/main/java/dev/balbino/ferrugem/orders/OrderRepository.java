package dev.balbino.ferrugem.orders;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrderRepository extends JpaRepository<Order, Long> {

    @Query("select distinct o from Order o left join fetch o.items where o.user.id = :userId order by o.id desc")
    List<Order> findByUserWithItems(@Param("userId") Long userId);

    @Query("select distinct o from Order o left join fetch o.items join fetch o.user order by o.id desc")
    List<Order> findAllWithItems();
}
