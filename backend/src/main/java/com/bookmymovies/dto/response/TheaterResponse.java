package com.bookmymovies.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TheaterResponse {

    private Long id;
    private String name;
    private String city;
    private String address;
    private List<ScreenResponse> screens;
}
