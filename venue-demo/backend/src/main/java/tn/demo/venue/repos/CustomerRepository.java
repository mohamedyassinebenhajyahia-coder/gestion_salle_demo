package tn.demo.venue.repos;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tn.demo.venue.entities.Customer;

import java.util.List;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    @Query("select c from Customer c where lower(c.fullName) like lower(concat('%', :q, '%')) or lower(c.phone) like lower(concat('%', :q, '%'))")
    List<Customer> search(@Param("q") String q);
}
