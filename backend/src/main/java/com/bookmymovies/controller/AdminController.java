package com.bookmymovies.controller;

import com.bookmymovies.dto.response.ApiResponse;
import com.bookmymovies.dto.response.DashboardResponse;
import com.bookmymovies.entity.enums.BookingStatus;
import com.bookmymovies.repository.BookingRepository;
import com.bookmymovies.repository.MovieRepository;
import com.bookmymovies.repository.TheaterRepository;
import com.bookmymovies.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final MovieRepository movieRepository;
    private final TheaterRepository theaterRepository;
    private final BookingRepository bookingRepository;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardResponse>> getDashboard() {
        DashboardResponse dashboard = DashboardResponse.builder()
                .totalUsers(userRepository.count())
                .totalMovies(movieRepository.count())
                .totalTheaters(theaterRepository.count())
                .totalBookings(bookingRepository.count())
                .confirmedBookings(bookingRepository.countByStatus(BookingStatus.CONFIRMED))
                .pendingBookings(bookingRepository.countByStatus(BookingStatus.PENDING))
                .cancelledBookings(bookingRepository.countByStatus(BookingStatus.CANCELLED))
                .totalRevenue(bookingRepository.getTotalRevenue())
                .build();
        return ResponseEntity.ok(ApiResponse.success(dashboard));
    }
}
