package noel.config;

import jakarta.servlet.http.HttpSession;
import noel.service.AdminService;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    public static final String ADMIN = "admin";
    private final AdminService admin;

    public WebConfig(AdminService admin) { this.admin = admin; }

    /** Moi API /api/admin/** (tru dang nhap) phai co co admin trong phien. */
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new org.springframework.web.servlet.HandlerInterceptor() {
            @Override
            public boolean preHandle(jakarta.servlet.http.HttpServletRequest req, jakarta.servlet.http.HttpServletResponse res, Object h)
                    throws java.io.IOException {
                if (req.getRequestURI().equals("/api/admin/login")) return true;
                HttpSession s = req.getSession(false);
                if (s != null && s.getAttribute(ADMIN) != null) return true;
                res.setStatus(HttpStatus.UNAUTHORIZED.value());
                res.setContentType("application/json;charset=UTF-8");
                res.getWriter().write("{\"error\":\"Vui lòng đăng nhập quản trị.\"}");
                return false;
            }
        }).addPathPatterns("/api/admin/**");
    }

    /** Anh san pham tai len. */
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**").addResourceLocations(admin.uploadDir().toUri().toString());
    }
}
