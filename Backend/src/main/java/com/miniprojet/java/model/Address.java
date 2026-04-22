package com.miniprojet.java.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "addresses")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Address {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "rue", nullable = false)
    private String rue;
    @Column(name = "ville", nullable = false)
    private String ville;
    @Column(name = "code_postal", nullable = false)
    private String codePostal;
    @Column(name = "pays", nullable = false)
    private String pays;

    @Builder.Default
    private boolean principal = false;
}