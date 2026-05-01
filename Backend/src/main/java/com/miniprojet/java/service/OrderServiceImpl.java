package com.miniprojet.java.service;

import com.miniprojet.java.dto.OrderDTO;
import com.miniprojet.java.dto.OrderItemDTO;
import com.miniprojet.java.model.Order;
import com.miniprojet.java.model.OrderItem;
import com.miniprojet.java.repository.OrderRepository;
import com.miniprojet.java.repository.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;

    @Override
    public List<OrderDTO> getOrdersByClient(Long clientId) {
        List<Order> orders = orderRepository.findByCustomer_Id(clientId);
        return orders.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    private OrderDTO convertToDTO(Order order) {
        List<OrderItemDTO> items = order.getLignes().stream()
                .map(this::convertItemToDTO)
                .collect(Collectors.toList());

        return OrderDTO.builder()
                .id(order.getId())
                .orderDate(order.getDateCommande())
                .totalAmount(order.getTotalTTC().doubleValue())
                .status(order.getStatut().name())
                .items(items)
                .build();
    }

    private OrderItemDTO convertItemToDTO(OrderItem item) {
        return OrderItemDTO.builder()
                .id(item.getId())
                .productName(item.getProduct().getNomProduit())
                .quantity(item.getQuantite())
                .price(item.getPrixUnitaire().doubleValue())
                .build();
    }
}