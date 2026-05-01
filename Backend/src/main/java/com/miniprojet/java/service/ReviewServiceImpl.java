package com.miniprojet.java.service;

import com.miniprojet.java.dto.ReviewDTO;
import com.miniprojet.java.dto.ProductSummaryDTO;
import com.miniprojet.java.model.Review;
import com.miniprojet.java.repository.ReviewRepository;
import com.miniprojet.java.repository.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;

    @Override
    public List<ReviewDTO> getReviewsByClient(Long clientId) {
        List<Review> reviews = reviewRepository.findByCustomer_Id(clientId);
        return reviews.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    private ReviewDTO convertToDTO(Review review) {
        ProductSummaryDTO product = ProductSummaryDTO.builder()
                .id(review.getProduct().getId())
                .nomProduit(review.getProduct().getNomProduit())
                .imageProduit(review.getProduct().getImageProduit())
                .build();

        return ReviewDTO.builder()
                .id(review.getId())
                .rating(review.getNote())
                .comment(review.getCommentaire())
                .createdAt(review.getDateCreation())
                .product(product)
                .build();
    }
}