package com.vijay.employeemanagement.controller;

import com.vijay.employeemanagement.dto.ApiResponse;
import com.vijay.employeemanagement.dto.AssetDTO;
import com.vijay.employeemanagement.service.AssetService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/assets")
public class AssetController {

    private final AssetService assetService;

    public AssetController(AssetService assetService) {
        this.assetService = assetService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<AssetDTO>>> getAllAssets() {
        return ResponseEntity.ok(ApiResponse.success("Assets fetched successfully", assetService.getAllAssets()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<AssetDTO>> createAsset(@RequestBody AssetDTO dto) {
        return ResponseEntity.ok(ApiResponse.success("Asset created successfully", assetService.createAsset(dto)));
    }

    @PutMapping("/{id}/assign/{employeeId}")
    public ResponseEntity<ApiResponse<AssetDTO>> assignAsset(@PathVariable Long id, @PathVariable Long employeeId) {
        return ResponseEntity.ok(ApiResponse.success("Asset assigned successfully", assetService.assignAsset(id, employeeId)));
    }

    @PutMapping("/{id}/return")
    public ResponseEntity<ApiResponse<AssetDTO>> returnAsset(@PathVariable Long id, @RequestParam(required = false) String condition) {
        return ResponseEntity.ok(ApiResponse.success("Asset returned successfully", assetService.returnAsset(id, condition)));
    }
}
