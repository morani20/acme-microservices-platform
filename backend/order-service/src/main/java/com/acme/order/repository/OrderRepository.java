package com.acme.order.repository;

import com.acme.order.entity.OrderRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface OrderRepository extends JpaRepository<OrderRecord, UUID> {

    Page<OrderRecord> findByCustomerNameContainingIgnoreCaseOrReferenceContainingIgnoreCase(
            String name, String ref, Pageable pageable);

    long countByStatus(String status);

    @Query("select coalesce(sum(o.total), 0) from OrderRecord o where o.status in ('PAID','FULFILLED')")
    BigDecimal totalRevenue();

    @Query("select coalesce(sum(o.total), 0) from OrderRecord o where o.status in ('PAID','FULFILLED') and o.createdAt >= :since")
    BigDecimal revenueSince(Instant since);

    @Query("select function('to_char', o.createdAt, 'YYYY-MM-DD') as day, coalesce(sum(o.total), 0) as total " +
           "from OrderRecord o where o.createdAt >= :since and o.status in ('PAID','FULFILLED') " +
           "group by function('to_char', o.createdAt, 'YYYY-MM-DD') order by day asc")
    List<DailyRevenue> revenueByDay(Instant since);

    interface DailyRevenue {
        String getDay();
        BigDecimal getTotal();
    }
}
