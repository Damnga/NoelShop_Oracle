package noel.repo;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public class CouponRepo {
    private final JdbcTemplate jdbc;

    public CouponRepo(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    /** Phan tram giam cua ma dang hoat dong (khong phan biet hoa thuong). */
    public Optional<Integer> activePercent(String code) {
        if (code == null || code.isBlank()) return Optional.empty();
        return jdbc.queryForList("SELECT percent FROM coupons WHERE code = ? AND active = 1", Integer.class,
                code.trim().toUpperCase()).stream().findFirst();
    }
}
