package com.remitflow.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class DTOs {

    // ---- Auth DTOs ----

    @Data
    public static class RegisterRequest {
        @NotBlank
        private String fullName;
        @Email @NotBlank
        private String email;
        @NotBlank
        private String password;
        private String phone;
    }

    @Data
    public static class LoginRequest {
        @Email @NotBlank
        private String email;
        @NotBlank
        private String password;
    }

    @Data
    public static class AuthResponse {
        private String token;
        private String email;
        private String fullName;

        public AuthResponse(String token, String email, String fullName) {
            this.token = token;
            this.email = email;
            this.fullName = fullName;
        }
    }

    // ---- Transaction DTOs ----

    @Data
    public static class TransactionRequest {
        @NotBlank
        private String recipientName;
        @NotBlank
        private String recipientAccount;
        @NotBlank
        private String fromCurrency;
        @NotBlank
        private String toCurrency;
        @NotNull @Positive
        private BigDecimal amount;
        private String route = "SWIFT";
    }

    @Data
    public static class TransactionResponse {
        private Long id;
        private String recipientName;
        private String fromCurrency;
        private String toCurrency;
        private BigDecimal amount;
        private BigDecimal convertedAmount;
        private BigDecimal exchangeRate;
        private String status;
        private String route;
        private Boolean fraudFlagged;
        private Double fraudScore;
        private String fraudReason;
        private LocalDateTime createdAt;
    }

    // ---- Exchange Rate DTOs ----

    @Data
    public static class ExchangeRateResponse {
        private String baseCurrency;
        private java.util.Map<String, Double> rates;
        private LocalDateTime fetchedAt;
    }

    // ---- Dashboard Stats DTO ----

    @Data
    public static class DashboardStats {
        private Double todayVolume;
        private Long totalTransactions;
        private Long fraudBlocked;
        private Double avgLatencyMs;
    }
}
