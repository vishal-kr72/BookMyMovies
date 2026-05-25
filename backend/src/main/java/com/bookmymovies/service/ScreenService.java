package com.bookmymovies.service;

import com.bookmymovies.dto.request.ScreenRequest;
import com.bookmymovies.dto.response.ScreenResponse;
import com.bookmymovies.entity.Screen;
import com.bookmymovies.entity.Seat;
import com.bookmymovies.entity.Theater;
import com.bookmymovies.entity.enums.SeatType;
import com.bookmymovies.exception.ResourceNotFoundException;
import com.bookmymovies.repository.ScreenRepository;
import com.bookmymovies.repository.SeatRepository;
import com.bookmymovies.repository.TheaterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for screen management. Auto-generates seats when a screen is created.
 */
@Service
@RequiredArgsConstructor
public class ScreenService {

    private final ScreenRepository screenRepository;
    private final TheaterRepository theaterRepository;
    private final SeatRepository seatRepository;

    public List<ScreenResponse> getScreensByTheater(Long theaterId) {
        return screenRepository.findByTheaterId(theaterId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Create a new screen and auto-generate seats.
     * Layout: Rows A-Z, each row has up to 20 seats.
     * First 30% = VIP (₹300), Next 40% = PREMIUM (₹200), Last 30% = REGULAR (₹150).
     */
    @Transactional
    public ScreenResponse createScreen(ScreenRequest request) {
        Theater theater = theaterRepository.findById(request.getTheaterId())
                .orElseThrow(() -> new ResourceNotFoundException("Theater", "id", request.getTheaterId()));

        Screen screen = Screen.builder()
                .screenName(request.getScreenName())
                .totalSeats(request.getTotalSeats())
                .theater(theater)
                .build();
        screen = screenRepository.save(screen);

        // Auto-generate seats
        generateSeats(screen, request.getTotalSeats());

        return mapToResponse(screen);
    }

    /** Generate seats with rows and types */
    private void generateSeats(Screen screen, int totalSeats) {
        List<Seat> seats = new ArrayList<>();
        int seatsPerRow = 10;
        int totalRows = (int) Math.ceil((double) totalSeats / seatsPerRow);
        int seatCount = 0;

        for (int row = 0; row < totalRows && seatCount < totalSeats; row++) {
            char rowLetter = (char) ('A' + row);
            int seatsInThisRow = Math.min(seatsPerRow, totalSeats - seatCount);

            for (int col = 1; col <= seatsInThisRow; col++) {
                seatCount++;
                String seatNumber = rowLetter + String.valueOf(col);

                // Determine seat type based on row position
                SeatType seatType;
                BigDecimal price;
                double rowPercent = (double) (row + 1) / totalRows;

                if (rowPercent <= 0.3) {
                    seatType = SeatType.VIP;
                    price = new BigDecimal("300.00");
                } else if (rowPercent <= 0.7) {
                    seatType = SeatType.PREMIUM;
                    price = new BigDecimal("200.00");
                } else {
                    seatType = SeatType.REGULAR;
                    price = new BigDecimal("150.00");
                }

                Seat seat = Seat.builder()
                        .seatNumber(seatNumber)
                        .seatType(seatType)
                        .price(price)
                        .screen(screen)
                        .build();
                seats.add(seat);
            }
        }
        seatRepository.saveAll(seats);
    }

    private ScreenResponse mapToResponse(Screen screen) {
        return ScreenResponse.builder()
                .id(screen.getId())
                .screenName(screen.getScreenName())
                .totalSeats(screen.getTotalSeats())
                .theaterId(screen.getTheater().getId())
                .theaterName(screen.getTheater().getName())
                .build();
    }
}
