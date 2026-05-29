package com.remitflow.service;

import com.remitflow.dto.DTOs.*;
import com.remitflow.model.Transaction;
import com.remitflow.model.User;
import com.remitflow.repository.TransactionRepository;
import com.remitflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final ExchangeRateService exchangeRateService;
    private final FraudDetectionService fraudDetectionService;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public TransactionResponse createTransaction(TransactionRequest request) {
        // Get current logged-in user
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Build transaction
        Transaction txn = new Transaction();
        txn.setSender(user);
        txn.setRecipientName(request.getRecipientName());
        txn.setRecipientAccount(request.getRecipientAccount());
        txn.setFromCurrency(request.getFromCurrency());
        txn.setToCurrency(request.getToCurrency());
        txn.setAmount(request.getAmount());
        txn.setRoute(Transaction.TransferRoute.valueOf(request.getRoute()));

        // Calculate exchange rate and converted amount
        double rate = exchangeRateService.getRate(request.getFromCurrency(), request.getToCurrency());
        txn.setExchangeRate(BigDecimal.valueOf(rate).setScale(6, RoundingMode.HALF_UP));
        txn.setConvertedAmount(request.getAmount().multiply(BigDecimal.valueOf(rate)).setScale(2, RoundingMode.HALF_UP));

        // Run AI fraud detection
        FraudDetectionService.FraudResult fraudResult = fraudDetectionService.analyze(txn, user);
        txn.setFraudFlagged(fraudResult.flagged());
        txn.setFraudScore(fraudResult.score());
        txn.setFraudReason(fraudResult.reason());

        // Set status based on fraud check
        if (fraudResult.flagged()) {
            txn.setStatus(Transaction.Status.FLAGGED);
            log.warn("Transaction FLAGGED for user {}: {}", email, fraudResult.reason());
        } else {
            txn.setStatus(Transaction.Status.PROCESSING);
        }

        Transaction saved = transactionRepository.save(txn);

        // Broadcast to WebSocket so all connected dashboards update in real-time
        TransactionResponse response = mapToResponse(saved);
        messagingTemplate.convertAndSend("/topic/transactions", response);

        // Simulate async processing (in production this would be a Kafka consumer)
        if (!fraudResult.flagged()) {
            simulateProcessing(saved);
        }

        return response;
    }

    public List<TransactionResponse> getMyTransactions() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return transactionRepository.findBySenderOrderByCreatedAtDesc(user)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<TransactionResponse> getRecentTransactions() {
        return transactionRepository.findTop10ByOrderByCreatedAtDesc()
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public DashboardStats getDashboardStats() {
        LocalDateTime startOfDay = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0);
        DashboardStats stats = new DashboardStats();
        stats.setTodayVolume(transactionRepository.sumCompletedVolumeSince(startOfDay));
        stats.setTotalTransactions(transactionRepository.count());
        stats.setFraudBlocked(transactionRepository.countFraudFlaggedSince(startOfDay));
        stats.setAvgLatencyMs(142.0); // In production: measure actual latency
        return stats;
    }

    /**
     * Simulates async transaction processing.
     * In production: Spring @Async + Kafka consumer would handle this.
     */
    private void simulateProcessing(Transaction txn) {
        new Thread(() -> {
            try {
                Thread.sleep(2000); // Simulate payment gateway delay
                txn.setStatus(Transaction.Status.COMPLETED);
                txn.setCompletedAt(LocalDateTime.now());
                transactionRepository.save(txn);

                // Broadcast completion
                messagingTemplate.convertAndSend("/topic/transactions", mapToResponse(txn));
                log.info("Transaction {} completed", txn.getId());
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }).start();
    }

    private TransactionResponse mapToResponse(Transaction txn) {
        TransactionResponse res = new TransactionResponse();
        res.setId(txn.getId());
        res.setRecipientName(txn.getRecipientName());
        res.setFromCurrency(txn.getFromCurrency());
        res.setToCurrency(txn.getToCurrency());
        res.setAmount(txn.getAmount());
        res.setConvertedAmount(txn.getConvertedAmount());
        res.setExchangeRate(txn.getExchangeRate());
        res.setStatus(txn.getStatus().name());
        res.setRoute(txn.getRoute().name());
        res.setFraudFlagged(txn.getFraudFlagged());
        res.setFraudScore(txn.getFraudScore());
        res.setFraudReason(txn.getFraudReason());
        res.setCreatedAt(txn.getCreatedAt());
        return res;
    }
}
