package tn.demo.venue.repos;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tn.demo.venue.entities.Booking;

import java.time.LocalDateTime;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("""
        select b from Booking b
        where (:roomId is null or b.room.id = :roomId)
          and b.startDt < :to and b.endDt > :from
        order by b.startDt asc
    """)
    List<Booking> findInRange(@Param("roomId") Long roomId,
                             @Param("from") LocalDateTime from,
                             @Param("to") LocalDateTime to);

    @Query("""
        select b from Booking b
        where (:roomId is null or b.room.id = :roomId)
          and (:status is null or cast(b.status as string) = :status)
          and (:from is null or b.startDt >= :from)
          and (:to is null or b.startDt < :to)
          and (:q is null or lower(b.customer.fullName) like lower(concat('%', :q, '%')))
        order by b.startDt desc
    """)
    List<Booking> search(@Param("roomId") Long roomId,
                         @Param("status") String status,
                         @Param("from") LocalDateTime from,
                         @Param("to") LocalDateTime to,
                         @Param("q") String q);
}
