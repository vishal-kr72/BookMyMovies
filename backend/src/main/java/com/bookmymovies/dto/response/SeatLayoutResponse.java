package com.bookmymovies.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * Seat layout response for the seat selection UI.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SeatLayoutResponse {

    private Long showId;
    private String movieTitle;
    private String theaterName;
    private String screenName;
    private List<SeatInfo> seats;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SeatInfo {
        private Long showSeatId;
        private Long seatId;
        private String seatNumber;
        private String seatType;
        private BigDecimal price;
        private String status; // AVAILABLE, LOCKED, BOOKED
    }
}
