package com.bookmymovies.repository;

import com.bookmymovies.entity.ShowSeat;
import com.bookmymovies.entity.enums.ShowSeatStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ShowSeatRepository extends JpaRepository<ShowSeat, Long> {

    List<ShowSeat> findByShowId(Long showId);

    List<ShowSeat> findByShowIdAndStatus(Long showId, ShowSeatStatus status);

    @Query("SELECT COUNT(ss) FROM ShowSeat ss WHERE ss.show.id = :showId AND ss.status = :status")
    Integer countByShowIdAndStatus(@Param("showId") Long showId, @Param("status") ShowSeatStatus status);

    /** Release expired seat locks - used by scheduled task */
    @Modifying
    @Query("UPDATE ShowSeat ss SET ss.status = 'AVAILABLE', ss.lockedUntil = NULL, ss.lockedByUserId = NULL " +
           "WHERE ss.status = 'LOCKED' AND ss.lockedUntil < :now")
    int releaseExpiredLocks(@Param("now") LocalDateTime now);
}
