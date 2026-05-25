package com.bookmymovies.service;

import com.bookmymovies.dto.request.TheaterRequest;
import com.bookmymovies.dto.response.ScreenResponse;
import com.bookmymovies.dto.response.TheaterResponse;
import com.bookmymovies.entity.Theater;
import com.bookmymovies.exception.ResourceNotFoundException;
import com.bookmymovies.repository.TheaterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for theater management.
 */
@Service
@RequiredArgsConstructor
public class TheaterService {

    private final TheaterRepository theaterRepository;

    public List<TheaterResponse> getAllTheaters() {
        return theaterRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public TheaterResponse getTheaterById(Long id) {
        Theater theater = theaterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Theater", "id", id));
        return mapToResponse(theater);
    }

    public List<TheaterResponse> getTheatersByCity(String city) {
        return theaterRepository.findByCityIgnoreCase(city).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<String> getAllCities() {
        return theaterRepository.findAllCities();
    }

    @Transactional
    public TheaterResponse createTheater(TheaterRequest request) {
        Theater theater = Theater.builder()
                .name(request.getName())
                .city(request.getCity())
                .address(request.getAddress())
                .build();
        theater = theaterRepository.save(theater);
        return mapToResponse(theater);
    }

    @Transactional
    public TheaterResponse updateTheater(Long id, TheaterRequest request) {
        Theater theater = theaterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Theater", "id", id));
        theater.setName(request.getName());
        theater.setCity(request.getCity());
        theater.setAddress(request.getAddress());
        theater = theaterRepository.save(theater);
        return mapToResponse(theater);
    }

    @Transactional
    public void deleteTheater(Long id) {
        if (!theaterRepository.existsById(id)) {
            throw new ResourceNotFoundException("Theater", "id", id);
        }
        theaterRepository.deleteById(id);
    }

    private TheaterResponse mapToResponse(Theater theater) {
        List<ScreenResponse> screens = theater.getScreens() != null
                ? theater.getScreens().stream()
                    .map(screen -> ScreenResponse.builder()
                            .id(screen.getId())
                            .screenName(screen.getScreenName())
                            .totalSeats(screen.getTotalSeats())
                            .theaterId(theater.getId())
                            .theaterName(theater.getName())
                            .build())
                    .collect(Collectors.toList())
                : List.of();

        return TheaterResponse.builder()
                .id(theater.getId())
                .name(theater.getName())
                .city(theater.getCity())
                .address(theater.getAddress())
                .screens(screens)
                .build();
    }
}
