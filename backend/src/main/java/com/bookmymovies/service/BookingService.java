package com.bookmymovies.service;

import com.bookmymovies.dto.request.BookingRequest;
import com.bookmymovies.dto.response.BookingResponse;
import com.bookmymovies.entity.*;
import com.bookmymovies.entity.enums.BookingStatus;
import com.bookmymovies.entity.enums.ShowSeatStatus;
import com.bookmymovies.exception.*;
import com.bookmymovies.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final ShowSeatRepository showSeatRepository;
    private final ShowRepository showRepository;
    private final UserRepository userRepository;
    private final BookingSeatRepository bookingSeatRepository;

    private static final int SEAT_LOCK_MINUTES = 5;

    @Transactional
    public BookingResponse createBooking(Long userId, BookingRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        Show show = showRepository.findById(request.getShowId())
                .orElseThrow(() -> new ResourceNotFoundException("Show", "id", request.getShowId()));

        List<ShowSeat> showSeats = request.getShowSeatIds().stream()
                .map(id -> showSeatRepository.findById(id)
                        .orElseThrow(() -> new ResourceNotFoundException("ShowSeat", "id", id)))
                .collect(Collectors.toList());

        // Validate all seats are available
        for (ShowSeat ss : showSeats) {
            if (ss.getStatus() == ShowSeatStatus.BOOKED) {
                throw new SeatAlreadyBookedException(
                    "Seat " + ss.getSeat().getSeatNumber() + " is already booked");
            }
            if (ss.getStatus() == ShowSeatStatus.LOCKED
                    && ss.getLockedUntil() != null
                    && ss.getLockedUntil().isAfter(LocalDateTime.now())
                    && !userId.equals(ss.getLockedByUserId())) {
                throw new SeatAlreadyBookedException(
                    "Seat " + ss.getSeat().getSeatNumber() + " is temporarily held by another user");
            }
        }

        // Lock seats
        for (ShowSeat ss : showSeats) {
            ss.setStatus(ShowSeatStatus.LOCKED);
            ss.setLockedUntil(LocalDateTime.now().plusMinutes(SEAT_LOCK_MINUTES));
            ss.setLockedByUserId(userId);
        }
        showSeatRepository.saveAll(showSeats);

        // Calculate total
        BigDecimal total = showSeats.stream()
                .map(ss -> ss.getSeat().getPrice())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Create booking
        Booking booking = Booking.builder()
                .user(user)
                .show(show)
                .totalSeats(showSeats.size())
                .totalAmount(total)
                .status(BookingStatus.PENDING)
                .build();
        booking = bookingRepository.save(booking);

        // Create booking seats
        final Booking savedBooking = booking;
        List<BookingSeat> bookingSeats = showSeats.stream()
                .map(ss -> BookingSeat.builder()
                        .booking(savedBooking)
                        .showSeat(ss)
                        .build())
                .collect(Collectors.toList());
        bookingSeatRepository.saveAll(bookingSeats);

        return mapToResponse(booking);
    }

    public List<BookingResponse> getUserBookings(Long userId) {
        return bookingRepository.findByUserIdOrderByBookingTimeDesc(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public BookingResponse getBookingById(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", bookingId));
        return mapToResponse(booking);
    }

    public List<BookingResponse> getAllBookings() {
        return bookingRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public BookingResponse cancelBooking(Long bookingId, Long userId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", bookingId));

        if (!booking.getUser().getId().equals(userId)) {
            throw new BadRequestException("You can only cancel your own bookings");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("Booking is already cancelled");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        // Release seats
        List<BookingSeat> bSeats = bookingSeatRepository.findByBookingId(bookingId);
        for (BookingSeat bs : bSeats) {
            ShowSeat ss = bs.getShowSeat();
            ss.setStatus(ShowSeatStatus.AVAILABLE);
            ss.setLockedUntil(null);
            ss.setLockedByUserId(null);
            showSeatRepository.save(ss);
        }

        return mapToResponse(booking);
    }

    @Transactional
    public void confirmBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", bookingId));
        booking.setStatus(BookingStatus.CONFIRMED);
        bookingRepository.save(booking);

        // Mark seats as BOOKED
        List<BookingSeat> bSeats = bookingSeatRepository.findByBookingId(bookingId);
        for (BookingSeat bs : bSeats) {
            ShowSeat ss = bs.getShowSeat();
            ss.setStatus(ShowSeatStatus.BOOKED);
            ss.setLockedUntil(null);
            showSeatRepository.save(ss);
        }
    }

    private BookingResponse mapToResponse(Booking booking) {
        List<BookingSeat> bSeats = bookingSeatRepository.findByBookingId(booking.getId());
        List<String> seatNumbers = bSeats.stream()
                .map(bs -> bs.getShowSeat().getSeat().getSeatNumber())
                .collect(Collectors.toList());

        Show show = booking.getShow();
        return BookingResponse.builder()
                .id(booking.getId())
                .totalSeats(booking.getTotalSeats())
                .totalAmount(booking.getTotalAmount())
                .status(booking.getStatus().name())
                .bookingTime(booking.getBookingTime())
                .showId(show.getId())
                .showTime(show.getShowTime())
                .movieTitle(show.getMovie().getTitle())
                .moviePosterUrl(show.getMovie().getPosterUrl())
                .theaterName(show.getScreen().getTheater().getName())
                .screenName(show.getScreen().getScreenName())
                .theaterCity(show.getScreen().getTheater().getCity())
                .seatNumbers(seatNumbers)
                .paymentStatus(booking.getPayment() != null ? booking.getPayment().getStatus().name() : "NOT_PAID")
                .razorpayOrderId(booking.getPayment() != null ? booking.getPayment().getRazorpayOrderId() : null)
                .build();
    }
}
