package com.miniprojet.java.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ClientDashboardResponse {
    private Long clientId;
    private String clientName;
    private String clientEmail;
}