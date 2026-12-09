package noel.service;

import java.util.LinkedHashMap;
import java.util.Map;

/** Gio hang luu trong HttpSession: ma san pham -> so luong, giu thu tu them vao. */
public class Cart {
    public final Map<Long, Integer> items = new LinkedHashMap<>();
    public String coupon;
}
