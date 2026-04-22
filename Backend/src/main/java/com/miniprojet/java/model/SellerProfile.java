package com.miniprojet.java.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "seller_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class SellerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "nom_boutique", nullable = false)
    private String nomBoutique;

    @Column(name = "description")
    private String description;

    @Column(name = "logo")
    private String logo;

    @Builder.Default
    @Column(name = "note")
    private Double note = 0.0;
}