package noel;

import noel.model.CartLine;
import noel.model.OrderStatus;
import noel.model.Quote;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/** Kiem tra quy tac tinh tien + vong doi don (khong can DB). */
class QuoteTest {
    private CartLine line(long price, int qty) { return new CartLine(1, "sp", null, "#000000", price, qty, 99); }

    @Test
    void vi_du_trong_bao_cao() {
        // 2 cay thong 890.000 + 1 day den 119.000, ma GIANGSINH 15%
        Quote q = Quote.of(List.of(line(890_000, 2), line(119_000, 1)), "GIANGSINH", 15);
        assertEquals(1_899_000, q.subtotal());
        assertEquals(284_850, q.discount());
        assertEquals(0, q.shipFee());
        assertEquals(1_614_150, q.total());
    }

    @Test
    void phi_giao_hang_duoi_nguong() {
        Quote q = Quote.of(List.of(line(100_000, 1)), null, 0);
        assertEquals(30_000, q.shipFee());
        assertEquals(130_000, q.total());
        assertEquals(400_000, q.freeShipRemaining());
    }

    @Test
    void gio_trong_khong_mat_phi() {
        assertEquals(0, Quote.of(List.of(), null, 0).total());
    }

    @Test
    void vong_doi_don() {
        assertEquals(OrderStatus.CONFIRMED, OrderStatus.PENDING.next());
        assertEquals(OrderStatus.DONE, OrderStatus.SHIPPING.next());
        assertNull(OrderStatus.DONE.next());
        assertFalse(OrderStatus.DONE.cancellable());
        assertTrue(OrderStatus.PENDING.cancellable());
    }
}
