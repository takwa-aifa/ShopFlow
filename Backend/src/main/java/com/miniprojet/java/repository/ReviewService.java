package com.miniprojet.java.repository;

import com.miniprojet.java.dto.ReviewDTO;
import java.util.List;

public interface ReviewService {
    List<ReviewDTO> getReviewsByClient(Long clientId);
}