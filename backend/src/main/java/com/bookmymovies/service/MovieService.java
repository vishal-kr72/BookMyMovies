package com.bookmymovies.service;

import com.bookmymovies.dto.request.MovieRequest;
import com.bookmymovies.dto.response.MovieResponse;
import com.bookmymovies.entity.Movie;
import com.bookmymovies.exception.ResourceNotFoundException;
import com.bookmymovies.repository.MovieRepository;
import com.bookmymovies.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for movie CRUD operations, search, and filtering.
 */
@Service
@RequiredArgsConstructor
public class MovieService {

    private final MovieRepository movieRepository;
    private final ReviewRepository reviewRepository;

    /** Get all movies */
    public List<MovieResponse> getAllMovies() {
        return movieRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /** Get movie by ID */
    public MovieResponse getMovieById(Long id) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Movie", "id", id));
        return mapToResponse(movie);
    }

    /** Search movies by title keyword */
    public List<MovieResponse> searchMovies(String keyword) {
        return movieRepository.searchByTitle(keyword).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /** Filter movies by genre and/or language */
    public List<MovieResponse> filterMovies(String genre, String language) {
        return movieRepository.findByFilters(genre, language).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /** Get all distinct genres */
    public List<String> getAllGenres() {
        return movieRepository.findAllGenres();
    }

    /** Get all distinct languages */
    public List<String> getAllLanguages() {
        return movieRepository.findAllLanguages();
    }

    /** Create a new movie (Admin) */
    @Transactional
    public MovieResponse createMovie(MovieRequest request) {
        Movie movie = Movie.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .genre(request.getGenre())
                .language(request.getLanguage())
                .durationMinutes(request.getDurationMinutes())
                .releaseDate(request.getReleaseDate())
                .posterUrl(request.getPosterUrl())
                .trailerUrl(request.getTrailerUrl())
                .build();
        movie = movieRepository.save(movie);
        return mapToResponse(movie);
    }

    /** Update an existing movie (Admin) */
    @Transactional
    public MovieResponse updateMovie(Long id, MovieRequest request) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Movie", "id", id));

        movie.setTitle(request.getTitle());
        movie.setDescription(request.getDescription());
        movie.setGenre(request.getGenre());
        movie.setLanguage(request.getLanguage());
        movie.setDurationMinutes(request.getDurationMinutes());
        movie.setReleaseDate(request.getReleaseDate());
        movie.setPosterUrl(request.getPosterUrl());
        movie.setTrailerUrl(request.getTrailerUrl());

        movie = movieRepository.save(movie);
        return mapToResponse(movie);
    }

    /** Delete a movie (Admin) */
    @Transactional
    public void deleteMovie(Long id) {
        if (!movieRepository.existsById(id)) {
            throw new ResourceNotFoundException("Movie", "id", id);
        }
        movieRepository.deleteById(id);
    }

    /** Map Movie entity to MovieResponse DTO */
    public MovieResponse mapToResponse(Movie movie) {
        Double avgRating = reviewRepository.getAverageRatingByMovieId(movie.getId());
        Integer totalReviews = reviewRepository.countByMovieId(movie.getId());

        return MovieResponse.builder()
                .id(movie.getId())
                .title(movie.getTitle())
                .description(movie.getDescription())
                .genre(movie.getGenre())
                .language(movie.getLanguage())
                .durationMinutes(movie.getDurationMinutes())
                .releaseDate(movie.getReleaseDate())
                .posterUrl(movie.getPosterUrl())
                .trailerUrl(movie.getTrailerUrl())
                .rating(avgRating != null
                        ? BigDecimal.valueOf(avgRating).setScale(1, RoundingMode.HALF_UP)
                        : BigDecimal.ZERO)
                .totalReviews(totalReviews != null ? totalReviews : 0)
                .build();
    }
}
