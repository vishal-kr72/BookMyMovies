package com.bookmymovies.controller;

import com.bookmymovies.dto.request.ScreenRequest;
import com.bookmymovies.dto.request.ShowRequest;
import com.bookmymovies.dto.response.ApiResponse;
import com.bookmymovies.dto.response.ScreenResponse;
import com.bookmymovies.dto.response.SeatLayoutResponse;
import com.bookmymovies.dto.response.ShowResponse;
import com.bookmymovies.service.ScreenService;
import com.bookmymovies.service.SeatService;
import com.bookmymovies.service.ShowService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ShowController {

    private final ShowService showService;
    private final SeatService seatService;
    private final ScreenService screenService;

    @GetMapping("/shows/movie/{movieId}")
    public ResponseEntity<ApiResponse<List<ShowResponse>>> getShowsByMovie(
            @PathVariable Long movieId,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) Long theaterId) {
        List<ShowResponse> shows;
        if (city != null) {
            shows = showService.getShowsByMovieAndCity(movieId, city);
        } else if (theaterId != null) {
            shows = showService.getShowsByMovieAndTheater(movieId, theaterId);
        } else {
            shows = showService.getShowsByMovie(movieId);
        }
        return ResponseEntity.ok(ApiResponse.success(shows));
    }

    @GetMapping("/shows/{id}")
    public ResponseEntity<ApiResponse<ShowResponse>> getShowById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(showService.getShowById(id)));
    }

    @GetMapping("/shows/{id}/seats")
    public ResponseEntity<ApiResponse<SeatLayoutResponse>> getSeatLayout(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(seatService.getSeatLayout(id)));
    }

    @PostMapping("/admin/shows")
    public ResponseEntity<ApiResponse<ShowResponse>> createShow(@Valid @RequestBody ShowRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Show created", showService.createShow(request)));
    }

    @DeleteMapping("/admin/shows/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteShow(@PathVariable Long id) {
        showService.deleteShow(id);
        return ResponseEntity.ok(ApiResponse.success("Show deleted", null));
    }

    @PostMapping("/admin/screens")
    public ResponseEntity<ApiResponse<ScreenResponse>> createScreen(@Valid @RequestBody ScreenRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Screen created", screenService.createScreen(request)));
    }

    @GetMapping("/screens/theater/{theaterId}")
    public ResponseEntity<ApiResponse<List<ScreenResponse>>> getScreensByTheater(@PathVariable Long theaterId) {
        return ResponseEntity.ok(ApiResponse.success(screenService.getScreensByTheater(theaterId)));
    }
}
