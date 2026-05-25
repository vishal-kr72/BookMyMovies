package com.bookmymovies;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * BookMyMovies Application - Main Entry Point
 * A full-stack movie booking platform similar to BookMyShow.
 */
@SpringBootApplication
@EnableScheduling
public class BookMyMoviesApplication {

    public static void main(String[] args) {
        SpringApplication.run(BookMyMoviesApplication.class, args);
    }
}
