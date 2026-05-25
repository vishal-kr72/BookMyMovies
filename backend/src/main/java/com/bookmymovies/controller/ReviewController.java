package com.bookmymovies.controller;

import com.bookmymovies.dto.request.ReviewRequest;
import com.bookmymovies.dto.response.ApiResponse;
import com.bookmymovies.dto.response.ReviewResponse;
import com.bookmymovies.entity.User;
import com.bookmymovies.repository.UserRepository;
import com.bookmymovies.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;
    private final UserRepository userRepository;

    @GetMapping("/movie/{movieId}")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getMovieReviews(@PathVariable Long movieId) {
        return ResponseEntity.ok(ApiResponse.success(reviewService.getReviewsByMovie(movieId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ReviewResponse>> addReview(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ReviewRequest request) {
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(ApiResponse.success("Review added", reviewService.addReview(user.getId(), request)));
    }
}
