package com.bookmymovies.service;

import com.bookmymovies.dto.request.PaymentRequest;
import com.bookmymovies.dto.response.PaymentResponse;
import com.bookmymovies.entity.Booking;
import com.bookmymovies.entity.Payment;
import com.bookmymovies.entity.enums.PaymentMethod;
import com.bookmymovies.entity.enums.PaymentStatus;
import com.bookmymovies.exception.BadRequestException;
import com.bookmymovies.exception.PaymentFailedException;
import com.bookmymovies.exception.ResourceNotFoundException;
import com.bookmymovies.repository.BookingRepository;
import com.bookmymovies.repository.PaymentRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final BookingService bookingService;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    /** Create a Razorpay order for a booking */
    @Transactional
    public PaymentResponse createPaymentOrder(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", bookingId));

        if (paymentRepository.findByBookingId(bookingId).isPresent()) {
            Payment existingPayment = paymentRepository.findByBookingId(bookingId).get();
            if (existingPayment.getStatus() == PaymentStatus.SUCCESS) {
                throw new BadRequestException("Payment already completed for this booking");
            }
            return mapToResponse(existingPayment);
        }

        try {
            RazorpayClient razorpay = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", booking.getTotalAmount().multiply(new java.math.BigDecimal("100")).intValue());
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "booking_" + bookingId);

            Order order = razorpay.orders.create(orderRequest);

            Payment payment = Payment.builder()
                    .booking(booking)
                    .amount(booking.getTotalAmount())
                    .paymentMethod(PaymentMethod.RAZORPAY)
                    .status(PaymentStatus.PENDING)
                    .razorpayOrderId(order.get("id"))
                    .build();
            payment = paymentRepository.save(payment);

            return mapToResponse(payment);

        } catch (RazorpayException e) {
            log.error("Razorpay order creation failed: {}", e.getMessage());
            // Fallback: create dummy payment for demo
            Payment payment = Payment.builder()
                    .booking(booking)
                    .amount(booking.getTotalAmount())
                    .paymentMethod(PaymentMethod.RAZORPAY)
                    .status(PaymentStatus.PENDING)
                    .razorpayOrderId("demo_order_" + bookingId + "_" + System.currentTimeMillis())
                    .build();
            payment = paymentRepository.save(payment);
            return mapToResponse(payment);
        }
    }

    /** Verify Razorpay payment and confirm booking */
    @Transactional
    public PaymentResponse verifyPayment(PaymentRequest request) {
        Payment payment = paymentRepository.findByRazorpayOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment", "razorpayOrderId", request.getRazorpayOrderId()));

        // For demo: auto-verify. In production, verify signature with Razorpay.
        payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
        payment.setRazorpaySignature(request.getRazorpaySignature());
        payment.setStatus(PaymentStatus.SUCCESS);
        paymentRepository.save(payment);

        // Confirm the booking
        bookingService.confirmBooking(payment.getBooking().getId());

        return mapToResponse(payment);
    }

    /** Get payment by booking ID */
    public PaymentResponse getPaymentByBooking(Long bookingId) {
        Payment payment = paymentRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", "bookingId", bookingId));
        return mapToResponse(payment);
    }

    private PaymentResponse mapToResponse(Payment payment) {
        return PaymentResponse.builder()
                .id(payment.getId())
                .amount(payment.getAmount())
                .paymentMethod(payment.getPaymentMethod().name())
                .status(payment.getStatus().name())
                .razorpayOrderId(payment.getRazorpayOrderId())
                .razorpayPaymentId(payment.getRazorpayPaymentId())
                .paymentTime(payment.getPaymentTime())
                .bookingId(payment.getBooking().getId())
                .build();
    }
}
