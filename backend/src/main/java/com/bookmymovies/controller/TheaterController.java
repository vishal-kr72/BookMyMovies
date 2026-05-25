package com.bookmymovies.controller;

import com.bookmymovies.dto.request.TheaterRequest;
import com.bookmymovies.dto.response.ApiResponse;
import com.bookmymovies.dto.response.TheaterResponse;
import com.bookmymovies.service.TheaterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class TheaterController {

    private final TheaterService theaterService;

    @GetMapping("/theaters")
    public ResponseEntity<ApiResponse<List<TheaterResponse>>> getTheaters(@RequestParam(required = false) String city) {
        List<TheaterResponse> theaters = city != null ? theaterService.getTheatersByCity(city) : theaterService.getAllTheaters();
        return ResponseEntity.ok(ApiResponse.success(theaters));
    }

    @GetMapping("/theaters/{id}")
    public ResponseEntity<ApiResponse<TheaterResponse>> getTheater(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(theaterService.getTheaterById(id)));
    }

    @GetMapping("/theaters/cities")
    public ResponseEntity<ApiResponse<List<String>>> getCities() {
        return ResponseEntity.ok(ApiResponse.success(theaterService.getAllCities()));
    }

    @PostMapping("/admin/theaters")
    public ResponseEntity<ApiResponse<TheaterResponse>> createTheater(@Valid @RequestBody TheaterRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Theater added", theaterService.createTheater(request)));
    }

    @PutMapping("/admin/theaters/{id}")
    public ResponseEntity<ApiResponse<TheaterResponse>> updateTheater(@PathVariable Long id, @Valid @RequestBody TheaterRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Theater updated", theaterService.updateTheater(id, request)));
    }

    @DeleteMapping("/admin/theaters/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTheater(@PathVariable Long id) {
        theaterService.deleteTheater(id);
        return ResponseEntity.ok(ApiResponse.success("Theater deleted", null));
    }
}
