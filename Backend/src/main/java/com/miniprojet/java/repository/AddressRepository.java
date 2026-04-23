package com.miniprojet.java.repository;
import com.miniprojet.java.model.Address;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface AddressRepository extends JpaRepository<Address, Long> {
    List<Address> findByUser_Id(Long userId);
    Optional<Address> findByUser_IdAndPrincipalTrue(Long userId);
}
