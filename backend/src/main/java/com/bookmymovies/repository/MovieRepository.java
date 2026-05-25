package com.bookmymovies.repository;

import com.bookmymovies.entity.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MovieRepository extends JpaRepository<Movie, Long> {

    List<Movie> findByGenreIgnoreCase(String genre);

    List<Movie> findByLanguageIgnoreCase(String language);

    @Query("SELECT m FROM Movie m WHERE LOWER(m.title) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Movie> searchByTitle(@Param("keyword") String keyword);

    @Query("SELECT m FROM Movie m WHERE " +
           "(:genre IS NULL OR LOWER(m.genre) = LOWER(:genre)) AND " +
           "(:language IS NULL OR LOWER(m.language) = LOWER(:language))")
    List<Movie> findByFilters(@Param("genre") String genre, @Param("language") String language);

    @Query("SELECT DISTINCT m.genre FROM Movie m")
    List<String> findAllGenres();

    @Query("SELECT DISTINCT m.language FROM Movie m")
    List<String> findAllLanguages();
}
