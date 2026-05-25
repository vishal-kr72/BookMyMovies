package com.bookmymovies.service;

import com.bookmymovies.dto.request.ShowRequest;
import com.bookmymovies.dto.response.ShowResponse;
import com.bookmymovies.entity.*;
import com.bookmymovies.entity.enums.ShowSeatStatus;
import com.bookmymovies.exception.ResourceNotFoundException;
import com.bookmymovies.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for show management. Auto-creates ShowSeats when a show is created.
 */
@Service
@RequiredArgsConstructor
public class ShowService {

    private final ShowRepository showRepository;
    private final MovieRepository movieRepository;
    private final ScreenRepository screenRepository;
    private final SeatRepository seatRepository;
    private final ShowSeatRepository showSeatRepository;

    /** Get all shows for a movie */
    public List<ShowResponse> getShowsByMovie(Long movieId) {
        return showRepository.findByMovieId(movieId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /** Get shows for a movie in a specific city */
    public List<ShowResponse> getShowsByMovieAndCity(Long movieId, String city) {
        return showRepository.findByMovieIdAndCity(movieId, city).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /** Get shows for a movie in a specific theater */
    public List<ShowResponse> getShowsByMovieAndTheater(Long movieId, Long theaterId) {
        return showRepository.findByMovieIdAndTheaterId(movieId, theaterId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /** Get show by ID */
    public ShowResponse getShowById(Long id) {
        Show show = showRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Show", "id", id));
        return mapToResponse(show);
    }

    /** Create a new show and generate ShowSeats from screen seats */
    @Transactional
    public ShowResponse createShow(ShowRequest request) {
        Movie movie = movieRepository.findById(request.getMovieId())
                .orElseThrow(() -> new ResourceNotFoundException("Movie", "id", request.getMovieId()));

        Screen screen = screenRepository.findById(request.getScreenId())
                .orElseThrow(() -> new ResourceNotFoundException("Screen", "id", request.getScreenId()));

        Show show = Show.builder()
                .movie(movie)
                .screen(screen)
                .showTime(request.getShowTime())
                .basePrice(request.getBasePrice())
                .build();
        show = showRepository.save(show);

        // Auto-generate ShowSeats from Screen's seats
        List<Seat> screenSeats = seatRepository.findByScreenId(screen.getId());
        final Show savedShow = show;
        List<ShowSeat> showSeats = screenSeats.stream()
                .map(seat -> ShowSeat.builder()
                        .show(savedShow)
                        .seat(seat)
                        .status(ShowSeatStatus.AVAILABLE)
                        .build())
                .collect(Collectors.toList());
        showSeatRepository.saveAll(showSeats);

        return mapToResponse(show);
    }

    /** Delete a show (Admin) */
    @Transactional
    public void deleteShow(Long id) {
        if (!showRepository.existsById(id)) {
            throw new ResourceNotFoundException("Show", "id", id);
        }
        showRepository.deleteById(id);
    }

    private ShowResponse mapToResponse(Show show) {
        Integer availableSeats = showSeatRepository.countByShowIdAndStatus(
                show.getId(), ShowSeatStatus.AVAILABLE);

        return ShowResponse.builder()
                .id(show.getId())
                .showTime(show.getShowTime())
                .basePrice(show.getBasePrice())
                .movieId(show.getMovie().getId())
                .movieTitle(show.getMovie().getTitle())
                .screenId(show.getScreen().getId())
                .screenName(show.getScreen().getScreenName())
                .theaterId(show.getScreen().getTheater().getId())
                .theaterName(show.getScreen().getTheater().getName())
                .theaterCity(show.getScreen().getTheater().getCity())
                .totalSeats(show.getScreen().getTotalSeats())
                .availableSeats(availableSeats != null ? availableSeats : 0)
                .build();
    }
}
