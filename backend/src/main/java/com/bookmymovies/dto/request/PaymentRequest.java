package com.bookmymovies.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentRequest {

    private Long bookingId;
    private String razorpayPaymentId;
    private String razorpayOrderId;
    private String razorpaySignature;
}
