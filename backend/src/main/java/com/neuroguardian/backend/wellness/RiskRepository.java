package com.neuroguardian.backend.wellness;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface RiskRepository extends JpaRepository<RiskPrediction, Long> {
    Optional<RiskPrediction> findTopByUserIdOrderByTimestampDesc(Long userId);
}
