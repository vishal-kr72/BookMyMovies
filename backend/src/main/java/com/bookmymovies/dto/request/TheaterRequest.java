package com.bookmymovies.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TheaterRequest {

    @NotBlank(message = "Theater name is required")
    private String name;

    @NotBlank(message = "City is required")
    private String city;

    private String address;
}
