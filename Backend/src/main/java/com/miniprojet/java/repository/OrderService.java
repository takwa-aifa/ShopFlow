package com.miniprojet.java.repository;

import com.miniprojet.java.dto.OrderDTO;
import java.util.List;

public interface OrderService {
    List<OrderDTO> getOrdersByClient(Long clientId);
}