package com.bookmymovies.service;

import com.bookmymovies.dto.response.SeatLayoutResponse;
import com.bookmymovies.entity.Show;
import com.bookmymovies.entity.ShowSeat;
import com.bookmymovies.exception.ResourceNotFoundException;
import com.bookmymovies.repository.ShowRepository;
import com.bookmymovies.repository.ShowSeatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SeatService {

    private final ShowSeatRepository showSeatRepository;
    private final ShowRepository showRepository;

    public SeatLayoutResponse getSeatLayout(Long showId) {
        Show show = showRepository.findById(showId)
                .orElseThrow(() -> new ResourceNotFoundException("Show", "id", showId));

        List<ShowSeat> showSeats = showSeatRepository.findByShowId(showId);

        List<SeatLayoutResponse.SeatInfo> seatInfos = showSeats.stream()
                .map(ss -> SeatLayoutResponse.SeatInfo.builder()
                        .showSeatId(ss.getId())
                        .seatId(ss.getSeat().getId())
                        .seatNumber(ss.getSeat().getSeatNumber())
                        .seatType(ss.getSeat().getSeatType().name())
                        .price(ss.getSeat().getPrice())
                        .status(ss.getStatus().name())
                        .build())
                .collect(Collectors.toList());

        return SeatLayoutResponse.builder()
                .showId(showId)
                .movieTitle(show.getMovie().getTitle())
                .theaterName(show.getScreen().getTheater().getName())
                .screenName(show.getScreen().getScreenName())
                .seats(seatInfos)
                .build();
    }
}
