package com.bookmymovies.service;

import com.bookmymovies.repository.ShowSeatRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * Scheduled task to release expired seat locks.
 * Runs every 60 seconds to free seats that were locked but not paid for.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class SeatLockScheduler {

    private final ShowSeatRepository showSeatRepository;

    @Scheduled(fixedRate = 60000) // Every 60 seconds
    @Transactional
    public void releaseExpiredLocks() {
        int released = showSeatRepository.releaseExpiredLocks(LocalDateTime.now());
        if (released > 0) {
            log.info("Released {} expired seat locks", released);
        }
    }
}
