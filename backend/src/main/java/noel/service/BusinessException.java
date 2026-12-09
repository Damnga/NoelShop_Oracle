package noel.service;

import org.springframework.http.HttpStatus;

/** Loi nghiep vu co thong bao tieng Viet hien thi cho nguoi dung. */
public class BusinessException extends RuntimeException {
    public final HttpStatus status;

    public BusinessException(String message) { this(HttpStatus.BAD_REQUEST, message); }

    public BusinessException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }
}
