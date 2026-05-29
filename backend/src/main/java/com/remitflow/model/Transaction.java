package com.remitflow.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "transactions")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_id", nullable = false)
    private User sender;

    @Column(nullable = false)
    private String recipientName;

    @Column(nullable = false)
    private String recipientAccount;

    @Column(nullable = false)
    private String fromCurrency;

    @Column(nullable = false)
    private String toCurrency;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;

    @Column(precision = 15, scale = 2)
    private BigDecimal convertedAmount;

    @Column(precision = 10, scale = 6)
    private BigDecimal exchangeRate;

    @Enumerated(EnumType.STRING)
    private Status status = Status.PENDING;

    @Enumerated(EnumType.STRING)
    private TransferRoute route = TransferRoute.SWIFT;

    // AI Fraud Detection fields
    private Boolean fraudFlagged = false;
    private Double fraudScore = 0.0;
    private String fraudReason;

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime completedAt;

    public enum Status {
        PENDING, PROCESSING, COMPLETED, FAILED, FLAGGED
    }

    public enum TransferRoute {
        SWIFT, UPI, SEPA, WIRE
    }
}
