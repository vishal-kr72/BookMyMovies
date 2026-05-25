package com.bookmymovies.config;

import com.bookmymovies.entity.*;
import com.bookmymovies.entity.enums.Role;
import com.bookmymovies.entity.enums.SeatType;
import com.bookmymovies.entity.enums.ShowSeatStatus;
import com.bookmymovies.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Seeds the database with sample data on first run.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final MovieRepository movieRepository;
    private final TheaterRepository theaterRepository;
    private final ScreenRepository screenRepository;
    private final SeatRepository seatRepository;
    private final ShowRepository showRepository;
    private final ShowSeatRepository showSeatRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already seeded. Skipping initialization.");
            return;
        }
        log.info("Seeding database with sample data...");

        // Create admin user
        User admin = userRepository.save(User.builder()
                .name("Admin User")
                .email("admin@bookmymovies.com")
                .password(passwordEncoder.encode("admin123"))
                .phone("9999999999")
                .role(Role.ROLE_ADMIN)
                .build());

        // Create regular user
        User user = userRepository.save(User.builder()
                .name("Vishal Kumar")
                .email("vishal@gmail.com")
                .password(passwordEncoder.encode("user123"))
                .phone("8888888888")
                .role(Role.ROLE_USER)
                .build());

        // Create movies
        List<Movie> movies = movieRepository.saveAll(List.of(
            Movie.builder().title("Pushpa 2: The Rule").description("Pushpa Raj returns with more power and dominance in the red sandalwood smuggling syndicate.").genre("Action").language("Hindi").durationMinutes(180).releaseDate(LocalDate.of(2024, 12, 5)).posterUrl("https://image.tmdb.org/t/p/w500/bGaClmVcjKhB2lB4qqfo4tVX6DB.jpg").build(),
            Movie.builder().title("Dune: Part Two").description("Paul Atreides unites with Chani and the Fremen while seeking revenge against those who destroyed his family.").genre("Sci-Fi").language("English").durationMinutes(166).releaseDate(LocalDate.of(2024, 3, 1)).posterUrl("https://image.tmdb.org/t/p/w500/8b8R8l88Qje9dn9OE8PY05Nez7S.jpg").build(),
            Movie.builder().title("Stree 2").description("The terror returns to Chanderi as a new evil threatens the town.").genre("Horror Comedy").language("Hindi").durationMinutes(150).releaseDate(LocalDate.of(2024, 8, 15)).posterUrl("https://image.tmdb.org/t/p/w500/stree2poster.jpg").build(),
            Movie.builder().title("RRR").description("A tale of two legendary revolutionaries and their journey far away from home.").genre("Action").language("Telugu").durationMinutes(187).releaseDate(LocalDate.of(2022, 3, 25)).posterUrl("https://image.tmdb.org/t/p/w500/nEufeZYpR9ivAtnt40Uu5iYdBqc.jpg").build(),
            Movie.builder().title("Oppenheimer").description("The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.").genre("Drama").language("English").durationMinutes(180).releaseDate(LocalDate.of(2023, 7, 21)).posterUrl("https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg").build(),
            Movie.builder().title("Jawan").description("A man is driven by a personal vendetta to rectify the wrongs in the society.").genre("Action").language("Hindi").durationMinutes(169).releaseDate(LocalDate.of(2023, 9, 7)).posterUrl("https://image.tmdb.org/t/p/w500/jawan_poster.jpg").build()
        ));

        // Create theaters
        Theater t1 = theaterRepository.save(Theater.builder().name("PVR Phoenix Mall").city("Mumbai").address("Lower Parel, Mumbai 400013").build());
        Theater t2 = theaterRepository.save(Theater.builder().name("INOX GVK One").city("Hyderabad").address("Banjara Hills, Hyderabad 500034").build());
        Theater t3 = theaterRepository.save(Theater.builder().name("Cinepolis DLF Mall").city("Delhi").address("Vasant Kunj, New Delhi 110070").build());

        // Create screens and seats
        List<Theater> theaters = List.of(t1, t2, t3);
        List<Screen> allScreens = new ArrayList<>();

        for (Theater theater : theaters) {
            for (int s = 1; s <= 2; s++) {
                Screen screen = screenRepository.save(Screen.builder()
                        .screenName("Screen " + s)
                        .totalSeats(50)
                        .theater(theater)
                        .build());
                allScreens.add(screen);

                // Generate seats: 5 rows x 10 seats
                List<Seat> seats = new ArrayList<>();
                for (int row = 0; row < 5; row++) {
                    char rowLetter = (char) ('A' + row);
                    for (int col = 1; col <= 10; col++) {
                        SeatType type = row < 1 ? SeatType.VIP : (row < 3 ? SeatType.PREMIUM : SeatType.REGULAR);
                        BigDecimal price = type == SeatType.VIP ? new BigDecimal("300") : (type == SeatType.PREMIUM ? new BigDecimal("200") : new BigDecimal("150"));
                        seats.add(Seat.builder()
                                .seatNumber(rowLetter + String.valueOf(col))
                                .seatType(type)
                                .price(price)
                                .screen(screen)
                                .build());
                    }
                }
                seatRepository.saveAll(seats);
            }
        }

        // Create shows and show seats
        LocalDateTime now = LocalDateTime.now();
        for (int i = 0; i < movies.size() && i < allScreens.size(); i++) {
            Movie movie = movies.get(i);
            Screen screen = allScreens.get(i);
            for (int t = 0; t < 3; t++) {
                LocalDateTime showTime = now.plusDays(1).withHour(10 + (t * 4)).withMinute(0).withSecond(0);
                Show show = showRepository.save(Show.builder()
                        .movie(movie)
                        .screen(screen)
                        .showTime(showTime)
                        .basePrice(new BigDecimal("150"))
                        .build());

                List<Seat> screenSeats = seatRepository.findByScreenId(screen.getId());
                List<ShowSeat> showSeats = screenSeats.stream()
                        .map(seat -> ShowSeat.builder()
                                .show(show)
                                .seat(seat)
                                .status(ShowSeatStatus.AVAILABLE)
                                .build())
                        .toList();
                showSeatRepository.saveAll(showSeats);
            }
        }

        log.info("Database seeding complete! Admin: admin@bookmymovies.com/admin123 | User: vishal@gmail.com/user123");
    }
}
