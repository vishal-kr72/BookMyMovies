package com.bookmymovies.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * BookingSeat entity - Junction table linking bookings to specific show seats.
 */
@Entity
@Table(name = "booking_seats")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class BookingSeat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Relationships
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "show_seat_id", nullable = false)
    private ShowSeat showSeat;
}
