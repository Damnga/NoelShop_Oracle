package noel.repo;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;

@Repository
public class AdminRepo {
    private final JdbcTemplate jdbc;

    public AdminRepo(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    /** Tra ve ho ten neu dung tai khoan/mat khau, nguoc lai null. Hash = SHA-256(salt + mat khau). */
    public String login(String username, String password) {
        if (username == null || password == null) return null;
        List<Map<String, Object>> rows = jdbc.queryForList(
                "SELECT salt, password_hash, full_name FROM admins WHERE username = ?", username.trim().toLowerCase());
        if (rows.isEmpty()) return null;
        var row = rows.get(0);
        String expected = String.valueOf(row.get("PASSWORD_HASH"));
        String actual = sha256Hex(row.get("SALT") + password);
        // So sanh thoi gian hang so, khong lo do dai khop
        boolean ok = MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), actual.getBytes(StandardCharsets.UTF_8));
        return ok ? String.valueOf(row.get("FULL_NAME")) : null;
    }

    static String sha256Hex(String s) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
