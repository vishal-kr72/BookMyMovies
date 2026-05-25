package com.bookmymovies.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ScreenRequest {

    @NotNull(message = "Theater ID is required")
    private Long theaterId;

    @NotBlank(message = "Screen name is required")
    private String screenName;

    @NotNull(message = "Total seats is required")
    private Integer totalSeats;
}
