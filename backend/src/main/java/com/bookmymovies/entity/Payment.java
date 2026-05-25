package com.bookmymovies.entity;

import com.bookmymovies.entity.enums.PaymentMethod;
import com.bookmymovies.entity.enums.PaymentStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Payment entity - Represents a payment transaction for a booking.
 */
@Entity
@Table(name = "payments")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(precision = 10, scale = 2, nullable = false)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private PaymentMethod paymentMethod = PaymentMethod.RAZORPAY;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private PaymentStatus status = PaymentStatus.PENDING;

    /** Razorpay order ID */
    private String razorpayOrderId;

    /** Razorpay payment ID (received after successful payment) */
    private String razorpayPaymentId;

    /** Razorpay signature for verification */
    private String razorpaySignature;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime paymentTime;

    // Relationships
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false, unique = true)
    private Booking booking;
}
