package com.vijay.employeemanagement.service;

import com.vijay.employeemanagement.dto.AssetDTO;
import com.vijay.employeemanagement.model.Asset;
import com.vijay.employeemanagement.model.Employee;
import com.vijay.employeemanagement.repository.AssetRepository;
import com.vijay.employeemanagement.repository.EmployeeRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AssetService {

    private final AssetRepository assetRepository;
    private final EmployeeRepository employeeRepository;

    public AssetService(AssetRepository assetRepository, EmployeeRepository employeeRepository) {
        this.assetRepository = assetRepository;
        this.employeeRepository = employeeRepository;
    }

    public List<AssetDTO> getAllAssets() {
        return assetRepository.findAll().stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public AssetDTO createAsset(AssetDTO dto) {
        Asset asset = Asset.builder()
                .assetCode(dto.assetCode())
                .assetType(dto.assetType())
                .make(dto.make())
                .model(dto.model())
                .serialNumber(dto.serialNumber())
                .status("AVAILABLE")
                .conditionStatus(dto.conditionStatus() != null ? dto.conditionStatus() : "NEW")
                .build();
        return mapToDTO(assetRepository.save(asset));
    }

    public AssetDTO assignAsset(Long id, Long employeeId) {
        Asset asset = assetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Asset not found"));
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        asset.setAssignedTo(employee);
        asset.setAssignedDate(LocalDate.now());
        asset.setStatus("ASSIGNED");

        return mapToDTO(assetRepository.save(asset));
    }

    public AssetDTO returnAsset(Long id, String condition) {
        Asset asset = assetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Asset not found"));

        asset.setAssignedTo(null);
        asset.setReturnDate(LocalDate.now());
        asset.setStatus("RETURNED");
        if (condition != null) {
            asset.setConditionStatus(condition);
        }

        return mapToDTO(assetRepository.save(asset));
    }

    private AssetDTO mapToDTO(Asset entity) {
        return new AssetDTO(
                entity.getId(),
                entity.getAssetCode(),
                entity.getAssetType(),
                entity.getMake(),
                entity.getModel(),
                entity.getSerialNumber(),
                entity.getAssignedTo() != null ? entity.getAssignedTo().getId() : null,
                entity.getAssignedTo() != null ? entity.getAssignedTo().getFirstName() + " " + entity.getAssignedTo().getLastName() : null,
                entity.getAssignedDate(),
                entity.getReturnDate(),
                entity.getConditionStatus(),
                entity.getStatus()
        );
    }
}
