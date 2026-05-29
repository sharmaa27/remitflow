package com.remitflow.service;

import com.remitflow.model.Transaction;
import com.remitflow.model.User;
import com.remitflow.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * AI Fraud Detection Engine
 *
 * Uses rule-based scoring to simulate ML fraud detection.
 * In production, this would call a trained XGBoost/RandomForest model.
 *
 * Scoring: 0.0 = clean, 1.0 = definite fraud
 * Threshold: > 0.7 = flagged
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class FraudDetectionService {

    private final TransactionRepository transactionRepository;

    private static final double FRAUD_THRESHOLD = 0.70;

    public FraudResult analyze(Transaction transaction, User user) {
        List<String> reasons = new ArrayList<>();
        double score = 0.0;

        // Rule 1: Velocity check — too many transactions in short time (weight: 0.35)
        long recentCount = transactionRepository.countRecentTransactions(
                user, LocalDateTime.now().minusMinutes(10));
        if (recentCount >= 3) {
            score += 0.35;
            reasons.add("High velocity: " + recentCount + " transactions in 10 mins");
        }

        // Rule 2: Large amount threshold (weight: 0.25)
        if (transaction.getAmount().compareTo(new BigDecimal("100000")) > 0) {
            score += 0.25;
            reasons.add("Large amount: " + transaction.getAmount());
        }

        // Rule 3: Unusual currency pair (weight: 0.15)
        List<String> highRiskCurrencies = List.of("NGN", "VND", "PKR", "IRR");
        if (highRiskCurrencies.contains(transaction.getToCurrency()) ||
            highRiskCurrencies.contains(transaction.getFromCurrency())) {
            score += 0.15;
            reasons.add("High-risk currency corridor");
        }

        // Rule 4: Round number amounts are suspicious (weight: 0.10)
        if (isRoundNumber(transaction.getAmount())) {
            score += 0.10;
            reasons.add("Suspiciously round amount");
        }

        // Rule 5: First transaction ever (slight risk, weight: 0.05)
        long totalTxns = transactionRepository.countRecentTransactions(
                user, LocalDateTime.now().minusYears(1));
        if (totalTxns == 0) {
            score += 0.05;
            reasons.add("First-time sender");
        }

        // Cap at 1.0
        score = Math.min(score, 1.0);

        boolean flagged = score >= FRAUD_THRESHOLD;

        log.info("Fraud analysis for user {}: score={}, flagged={}", user.getEmail(), score, flagged);

        return new FraudResult(flagged, score, String.join("; ", reasons));
    }

    private boolean isRoundNumber(BigDecimal amount) {
        return amount.remainder(new BigDecimal("1000")).compareTo(BigDecimal.ZERO) == 0
                && amount.compareTo(new BigDecimal("10000")) > 0;
    }

    public record FraudResult(boolean flagged, double score, String reason) {}
}
