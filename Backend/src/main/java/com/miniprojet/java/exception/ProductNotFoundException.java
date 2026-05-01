package com.miniprojet.java.exception;

public class ProductNotFoundException extends RuntimeException {
    public ProductNotFoundException(Long id) {
        super("Produit introuvable avec l'ID : " + id);
    }

    public ProductNotFoundException(String s) {
    }
}