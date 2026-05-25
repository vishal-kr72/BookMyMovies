package com.bookmymovies.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingResponse {

    private Long id;
    private Integer totalSeats;
    private BigDecimal totalAmount;
    private String status;
    private LocalDateTime bookingTime;

    // Show details
    private Long showId;
    private LocalDateTime showTime;
    private String movieTitle;
    private String moviePosterUrl;
    private String theaterName;
    private String screenName;
    private String theaterCity;

    // Seat details
    private List<String> seatNumbers;

    // Payment details
    private String paymentStatus;
    private String razorpayOrderId;
}
