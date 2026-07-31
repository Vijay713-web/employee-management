package com.vijay.employeemanagement.repository;

import com.vijay.employeemanagement.model.Asset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AssetRepository extends JpaRepository<Asset, Long> {
    Optional<Asset> findByAssetCode(String assetCode);
    List<Asset> findByAssignedToId(Long employeeId);
    List<Asset> findByStatus(String status);
}
