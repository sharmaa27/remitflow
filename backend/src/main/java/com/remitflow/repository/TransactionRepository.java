package com.remitflow.repository;

import com.remitflow.model.Transaction;
import com.remitflow.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findBySenderOrderByCreatedAtDesc(User sender);

    List<Transaction> findTop10ByOrderByCreatedAtDesc();

    List<Transaction> findByFraudFlaggedTrue();

    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.sender = :sender AND t.createdAt > :since")
    long countRecentTransactions(User sender, LocalDateTime since);

    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.fraudFlagged = true AND t.createdAt > :since")
    long countFraudFlaggedSince(LocalDateTime since);

    @Query("SELECT SUM(t.amount) FROM Transaction t WHERE t.status = 'COMPLETED' AND t.createdAt > :since")
    Double sumCompletedVolumeSince(LocalDateTime since);
}
