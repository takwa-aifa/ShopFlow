package com.miniprojet.java.service;

import com.miniprojet.java.dto.ProductRequest;
import com.miniprojet.java.dto.ProductResponse;
import com.miniprojet.java.dto.PromoRequest;
import com.miniprojet.java.exception.AccessDeniedException;
import com.miniprojet.java.exception.ProductNotFoundException;
import com.miniprojet.java.model.*;
import com.miniprojet.java.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final ReviewRepository reviewRepository;
    private final SellerProfileRepository sellerProfileRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    // GET /api/products — liste paginée + filtres
    public Page<ProductResponse> getProducts(
            Long categoryId, BigDecimal prixMin, BigDecimal prixMax,
            Long sellerId, Boolean promo, int page, int size, String sortBy) {

        Pageable pageable = buildPageable(page, size, sortBy);

        Specification<Product> spec = Specification
                .where(ProductSpecification.isActif())
                .and(ProductSpecification.hasCategory(categoryId))
                .and(ProductSpecification.prixBetween(prixMin, prixMax))
                .and(ProductSpecification.hasSeller(sellerId))
                .and(ProductSpecification.isEnPromo(promo));

        return productRepository.findAll(spec, pageable).map(this::toResponse);
    }

    // GET /api/products/{id} — détail complet
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));
        return toDetailResponse(product);
    }

    // POST /api/products — créer (SELLER/ADMIN)
    @Transactional
    public ProductResponse createProduct(ProductRequest request, User currentUser) {
        User seller = resolveSeller(request, currentUser);

        Product product = Product.builder()
                .seller(seller)
                .nomProduit(request.getNomProduit())
                .description(request.getDescription())
                .prix(request.getPrix())
                .prixPromo(request.getPrixPromo())
                .stock(request.getStock())
                .imageProduit(request.getImageProduit())
                .actif(true)
                .totalVentes(0)
                .build();

        if (request.getSousCategorieId() != null) {
            categoryRepository.findById(request.getSousCategorieId())
                    .ifPresent(product::setSousCategorie);
        }

        return toResponse(productRepository.save(product));
    }

    // PUT /api/products/{id} — modifier
    @Transactional
    public Product updateProduct(Long id, ProductRequest request, Long sellerId) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException("Produit introuvable."));

        if (!product.getSeller().getId().equals(sellerId)) {
            throw new AccessDeniedException("Action non autorisée.");
        }

        product.setNomProduit(request.getNomProduit());
        product.setDescription(request.getDescription());
        product.setPrix(request.getPrix());
        product.setStock(request.getStock());
        product.setImageProduit(request.getImageProduit()); // ← ligne critique

        return productRepository.save(product);
    }

    // DELETE /api/products/{id} — soft delete
    @Transactional
    public void deleteProduct(Long id, User currentUser) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));

        checkOwnership(product, currentUser);
        product.setActif(false);
        productRepository.save(product);
    }

    // GET /api/products/search?q=
    public Page<ProductResponse> searchProducts(String q, int page, int size) {
        Pageable pageable = PageRequest.of(page, size,
                Sort.by("dateDeCreation").descending());
        return productRepository.searchFullText(q, pageable).map(this::toResponse);
    }

    // GET /api/products/top-selling
    public List<ProductResponse> getTopSelling() {
        return productRepository.findTop10ByActifTrueOrderByTotalVentesDesc()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    // PUT /api/products/{id}/promo — appliquer promo
    @Transactional
    public ProductResponse addPromo(Long id, PromoRequest request, User currentUser) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));

        checkOwnership(product, currentUser);

        if (request.getPrixPromo().compareTo(product.getPrix()) >= 0) {
            throw new IllegalArgumentException(
                    "Le prix promo doit être inférieur au prix normal.");
        }

        product.setPrixPromo(request.getPrixPromo());
        return toResponse(productRepository.save(product));
    }
    @Transactional
    public void toggleStatus(Long productId, Long sellerId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ProductNotFoundException("Produit introuvable."));

        // Vérification que le produit appartient bien au vendeur connecté
        if (!product.getSeller().getId().equals(sellerId)) {
            throw new AccessDeniedException("Action non autorisée.");
        }

        product.setActif(!product.isActif());
        productRepository.save(product);
    }

    // GET /api/products/my — produits du vendeur connecté
    public Page<ProductResponse> getMyProducts(User currentUser, int page, int size, String q) {
        Pageable pageable = PageRequest.of(page, size,
                Sort.by("dateDeCreation").descending());

        if (q != null && !q.isBlank()) {
            Specification<Product> spec = Specification
                    .where(ProductSpecification.hasSeller(currentUser.getId()))
                    .and((root, query, cb) -> cb.or(
                            cb.like(cb.lower(root.get("nomProduit")),
                                    "%" + q.toLowerCase() + "%"),
                            cb.like(cb.lower(root.get("description")),
                                    "%" + q.toLowerCase() + "%")
                    ));
            return productRepository.findAll(spec, pageable).map(this::toResponse);
        }

        Specification<Product> spec = ProductSpecification.hasSeller(currentUser.getId());
        return productRepository.findAll(spec, pageable).map(this::toResponse);
    }

    // ── Méthodes privées ─────────────────────────────────────────────

    private User resolveSeller(ProductRequest request, User currentUser) {
        if (currentUser.getRole() == Role.ADMIN) {
            if (request.getSellerId() == null) {
                throw new IllegalArgumentException("L'ADMIN doit fournir un sellerId.");
            }
            return userRepository.findById(request.getSellerId())
                    .orElseThrow(() -> new RuntimeException(
                            "Vendeur introuvable avec l'ID : " + request.getSellerId()));
        }
        return currentUser;
    }

    private void checkOwnership(Product product, User currentUser) {
        if (currentUser.getRole() == Role.ADMIN) return;
        if (!product.getSeller().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException(
                    "Vous n'êtes pas autorisé à modifier ce produit.");
        }
    }

    private Pageable buildPageable(int page, int size, String sortBy) {
        Sort sort = switch (sortBy != null ? sortBy : "date") {
            case "prix_asc"  -> Sort.by("prix").ascending();
            case "prix_desc" -> Sort.by("prix").descending();
            case "ventes"    -> Sort.by("totalVentes").descending();
            default          -> Sort.by("dateDeCreation").descending();
        };
        return PageRequest.of(page, size, sort);
    }

    public ProductResponse toResponse(Product p) {
        Double avg = reviewRepository.avgNoteByProductId(p.getId());

        ProductResponse.SellerInfo sellerInfo = null;
        if (p.getSeller() != null) {
            SellerProfile profile = sellerProfileRepository
                    .findByUser(p.getSeller()).orElse(null);
            sellerInfo = ProductResponse.SellerInfo.builder()
                    .id(p.getSeller().getId())
                    .email(p.getSeller().getEmail())
                    .nomBoutique(profile != null ? profile.getNomBoutique() : "—")
                    .build();
        }

        ProductResponse.CategoryInfo catInfo = null;
        if (p.getSousCategorie() != null) {
            catInfo = ProductResponse.CategoryInfo.builder()
                    .id(p.getSousCategorie().getId())
                    .nom(p.getSousCategorie().getNom())
                    .build();
        }

        return ProductResponse.builder()
                .id(p.getId())
                .nomProduit(p.getNomProduit())
                .description(p.getDescription())
                .prix(p.getPrix())
                .prixPromo(p.getPrixPromo())
                .stock(p.getStock())
                .actif(p.isActif())
                .imageProduit(p.getImageProduit())
                .dateDeCreation(p.getDateDeCreation())
                .totalVentes(p.getTotalVentes())
                .seller(sellerInfo)
                .sousCategorie(catInfo)
                .noteMoyenne(avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0)
                .nombreAvis(0L)
                .build();
    }

    private ProductResponse toDetailResponse(Product p) {
        ProductResponse response = toResponse(p);

        List<ProductResponse.VariantInfo> variantes = productVariantRepository
                .findByProduct_Id(p.getId())
                .stream()
                .map(v -> ProductResponse.VariantInfo.builder()
                        .id(v.getId())
                        .typeModele(v.getTypeModele())
                        .prixDelta(v.getPrixDelta())
                        .build())
                .collect(Collectors.toList());

        response.setVariantes(variantes);
        return response;
    }
}