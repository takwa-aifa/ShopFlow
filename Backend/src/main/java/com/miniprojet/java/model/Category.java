package com.miniprojet.java.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "categorie")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Category {

    @Id
    @Column(name = "id", nullable = false, length = 10)
    @EqualsAndHashCode.Include
    private String id;
    @Column(name="description",nullable = false,length = 30)
    private  String description;
    @Column(name = "nom", nullable = false, unique = true)
    private String nom;
}