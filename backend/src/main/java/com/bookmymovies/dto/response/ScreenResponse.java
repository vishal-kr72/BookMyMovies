package com.bookmymovies.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScreenResponse {

    private Long id;
    private String screenName;
    private Integer totalSeats;
    private Long theaterId;
    private String theaterName;
}
