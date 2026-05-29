package com.remitflow.controller;

import com.remitflow.service.ExchangeRateService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/rates")
@RequiredArgsConstructor
public class ExchangeRateController {

    private final ExchangeRateService exchangeRateService;

    // Public endpoint — no auth needed for live rates display
    @GetMapping("/public")
    public ResponseEntity<Map<String, Object>> getPublicRates() {
        Map<String, Double> rates = exchangeRateService.getAllRates();
        return ResponseEntity.ok(Map.of(
                "baseCurrency", "INR",
                "rates", rates,
                "fetchedAt", LocalDateTime.now().toString()
        ));
    }

    @GetMapping("/convert")
    public ResponseEntity<Map<String, Object>> convert(
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam double amount) {

        double rate = exchangeRateService.getRate(from, to);
        double converted = amount * rate;

        return ResponseEntity.ok(Map.of(
                "from", from,
                "to", to,
                "amount", amount,
                "rate", rate,
                "converted", converted
        ));
    }
}
