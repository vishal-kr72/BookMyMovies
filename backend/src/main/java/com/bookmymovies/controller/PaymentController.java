package com.bookmymovies.controller;

import com.bookmymovies.dto.request.PaymentRequest;
import com.bookmymovies.dto.response.ApiResponse;
import com.bookmymovies.dto.response.PaymentResponse;
import com.bookmymovies.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    /** Create Razorpay order */
    @PostMapping("/create-order/{bookingId}")
    public ResponseEntity<ApiResponse<PaymentResponse>> createOrder(@PathVariable Long bookingId) {
        PaymentResponse payment = paymentService.createPaymentOrder(bookingId);
        return ResponseEntity.ok(ApiResponse.success("Payment order created", payment));
    }

    /** Verify payment after Razorpay callback */
    @PostMapping("/verify")
    public ResponseEntity<ApiResponse<PaymentResponse>> verifyPayment(@RequestBody PaymentRequest request) {
        PaymentResponse payment = paymentService.verifyPayment(request);
        return ResponseEntity.ok(ApiResponse.success("Payment verified successfully", payment));
    }

    /** Get payment by booking */
    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<ApiResponse<PaymentResponse>> getPayment(@PathVariable Long bookingId) {
        return ResponseEntity.ok(ApiResponse.success(paymentService.getPaymentByBooking(bookingId)));
    }

    /** Get Razorpay public key for frontend */
    @GetMapping("/razorpay-key")
    public ResponseEntity<ApiResponse<Map<String, String>>> getRazorpayKey() {
        return ResponseEntity.ok(ApiResponse.success(Map.of("key", razorpayKeyId)));
    }
}
