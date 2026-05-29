package com.remitflow.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import com.fasterxml.jackson.databind.JsonNode;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class ExchangeRateService {

    @Value("${exchangerate.api.key}")
    private String apiKey;

    @Value("${exchangerate.api.base-url}")
    private String baseUrl;

    private final WebClient.Builder webClientBuilder;

    // Cached in-memory fallback rates (used when API key not set)
    private static final Map<String, Double> FALLBACK_RATES = Map.of(
        "USD", 83.42,
        "GBP", 105.87,
        "EUR", 90.15,
        "AED", 22.71,
        "SGD", 61.38,
        "CAD", 61.20,
        "AUD", 54.30,
        "JPY", 0.56
    );

    private Map<String, Double> cachedRates = new HashMap<>(FALLBACK_RATES);

    /**
     * Get rates from INR base.
     * Cached in Redis for 5 minutes to save API calls.
     */
    @Cacheable(value = "exchangeRates", key = "'INR_rates'")
    public Map<String, Double> getRatesFromINR() {
        return fetchRatesFromAPI("INR");
    }

    /**
     * Get specific rate: how much toCurrency per 1 fromCurrency
     */
    public double getRate(String from, String to) {
        Map<String, Double> rates = getRatesFromINR();

        if (from.equals("INR")) {
            return rates.getOrDefault(to, 1.0);
        } else if (to.equals("INR")) {
            double rateFromINR = rates.getOrDefault(from, 1.0);
            return rateFromINR > 0 ? 1.0 / rateFromINR : 1.0;
        } else {
            // Cross rate: from -> INR -> to
            double fromToINR = rates.getOrDefault(from, 1.0);
            double toFromINR = rates.getOrDefault(to, 1.0);
            return fromToINR > 0 ? toFromINR / fromToINR : 1.0;
        }
    }

    /**
     * Scheduled refresh every 10 minutes
     */
    @Scheduled(fixedRate = 600000)
    public void refreshRates() {
        log.info("Refreshing exchange rates...");
        try {
            cachedRates = fetchRatesFromAPI("INR");
            log.info("Exchange rates refreshed successfully");
        } catch (Exception e) {
            log.warn("Failed to refresh rates, using cached values: {}", e.getMessage());
        }
    }

    private Map<String, Double> fetchRatesFromAPI(String baseCurrency) {
        // If API key not configured, return fallback rates
        if (apiKey == null || apiKey.equals("YOUR_FREE_API_KEY_HERE")) {
            log.warn("ExchangeRate API key not set — using fallback rates");
            return new HashMap<>(FALLBACK_RATES);
        }

        try {
            String url = baseUrl + "/" + apiKey + "/latest/" + baseCurrency;
            JsonNode response = webClientBuilder.build()
                    .get()
                    .uri(url)
                    .retrieve()
                    .bodyToMono(JsonNode.class)
                    .block();

            Map<String, Double> rates = new HashMap<>();
            if (response != null && response.has("conversion_rates")) {
                response.get("conversion_rates").fields()
                        .forEachRemaining(entry -> rates.put(entry.getKey(), entry.getValue().asDouble()));
            }
            return rates;
        } catch (Exception e) {
            log.error("Error fetching exchange rates: {}", e.getMessage());
            return new HashMap<>(FALLBACK_RATES);
        }
    }

    public Map<String, Double> getAllRates() {
        return new HashMap<>(cachedRates);
    }
}
