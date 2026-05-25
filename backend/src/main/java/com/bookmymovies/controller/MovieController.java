package com.bookmymovies.controller;

import com.bookmymovies.dto.request.MovieRequest;
import com.bookmymovies.dto.response.ApiResponse;
import com.bookmymovies.dto.response.MovieResponse;
import com.bookmymovies.service.MovieService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class MovieController {

    private final MovieService movieService;

    /** Get all movies (Public) */
    @GetMapping("/movies")
    public ResponseEntity<ApiResponse<List<MovieResponse>>> getAllMovies(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String genre,
            @RequestParam(required = false) String language) {
        List<MovieResponse> movies;
        if (search != null && !search.isEmpty()) {
            movies = movieService.searchMovies(search);
        } else if (genre != null || language != null) {
            movies = movieService.filterMovies(genre, language);
        } else {
            movies = movieService.getAllMovies();
        }
        return ResponseEntity.ok(ApiResponse.success(movies));
    }

    /** Get movie by ID (Public) */
    @GetMapping("/movies/{id}")
    public ResponseEntity<ApiResponse<MovieResponse>> getMovieById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(movieService.getMovieById(id)));
    }

    /** Get all genres (Public) */
    @GetMapping("/movies/genres")
    public ResponseEntity<ApiResponse<List<String>>> getAllGenres() {
        return ResponseEntity.ok(ApiResponse.success(movieService.getAllGenres()));
    }

    /** Get all languages (Public) */
    @GetMapping("/movies/languages")
    public ResponseEntity<ApiResponse<List<String>>> getAllLanguages() {
        return ResponseEntity.ok(ApiResponse.success(movieService.getAllLanguages()));
    }

    /** Add movie (Admin only) */
    @PostMapping("/admin/movies")
    public ResponseEntity<ApiResponse<MovieResponse>> createMovie(@Valid @RequestBody MovieRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Movie added successfully", movieService.createMovie(request)));
    }

    /** Update movie (Admin only) */
    @PutMapping("/admin/movies/{id}")
    public ResponseEntity<ApiResponse<MovieResponse>> updateMovie(@PathVariable Long id, @Valid @RequestBody MovieRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Movie updated successfully", movieService.updateMovie(id, request)));
    }

    /** Delete movie (Admin only) */
    @DeleteMapping("/admin/movies/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteMovie(@PathVariable Long id) {
        movieService.deleteMovie(id);
        return ResponseEntity.ok(ApiResponse.success("Movie deleted successfully", null));
    }
}
