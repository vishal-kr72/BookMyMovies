package com.bookmymovies.service;

import com.bookmymovies.dto.request.ReviewRequest;
import com.bookmymovies.dto.response.ReviewResponse;
import com.bookmymovies.entity.Movie;
import com.bookmymovies.entity.Review;
import com.bookmymovies.entity.User;
import com.bookmymovies.exception.DuplicateResourceException;
import com.bookmymovies.exception.ResourceNotFoundException;
import com.bookmymovies.repository.MovieRepository;
import com.bookmymovies.repository.ReviewRepository;
import com.bookmymovies.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final MovieRepository movieRepository;

    public List<ReviewResponse> getReviewsByMovie(Long movieId) {
        return reviewRepository.findByMovieIdOrderByCreatedAtDesc(movieId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ReviewResponse addReview(Long userId, ReviewRequest request) {
        if (reviewRepository.findByUserIdAndMovieId(userId, request.getMovieId()).isPresent()) {
            throw new DuplicateResourceException("You have already reviewed this movie");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        Movie movie = movieRepository.findById(request.getMovieId())
                .orElseThrow(() -> new ResourceNotFoundException("Movie", "id", request.getMovieId()));

        Review review = Review.builder()
                .user(user)
                .movie(movie)
                .rating(request.getRating())
                .comment(request.getComment())
                .build();
        review = reviewRepository.save(review);
        return mapToResponse(review);
    }

    private ReviewResponse mapToResponse(Review review) {
        return ReviewResponse.builder()
                .id(review.getId())
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .userName(review.getUser().getName())
                .userId(review.getUser().getId())
                .build();
    }
}
