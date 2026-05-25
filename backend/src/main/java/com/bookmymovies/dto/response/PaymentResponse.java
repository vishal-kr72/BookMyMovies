package com.bookmymovies.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentResponse {

    private Long id;
    private BigDecimal amount;
    private String paymentMethod;
    private String status;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private LocalDateTime paymentTime;
    private Long bookingId;
}
