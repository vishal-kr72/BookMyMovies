package com.bookmymovies.entity;

import com.bookmymovies.entity.enums.ShowSeatStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * ShowSeat entity - Maps seats to a specific show with availability status.
 * Supports seat locking during the booking process.
 */
@Entity
@Table(name = "show_seats", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"show_id", "seat_id"})
})
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class ShowSeat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private ShowSeatStatus status = ShowSeatStatus.AVAILABLE;

    /** Timestamp until which a LOCKED seat remains reserved. Null if not locked. */
    private LocalDateTime lockedUntil;

    /** User ID who locked this seat (for seat locking validation). */
    private Long lockedByUserId;

    // Relationships
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "show_id", nullable = false)
    private Show show;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "seat_id", nullable = false)
    private Seat seat;

    @OneToMany(mappedBy = "showSeat", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<BookingSeat> bookingSeats = new ArrayList<>();
}
