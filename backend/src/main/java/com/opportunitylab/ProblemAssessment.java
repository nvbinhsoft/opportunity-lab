package com.opportunitylab;

import com.fasterxml.jackson.annotation.JsonProperty;

record ProblemAssessment(int severity, int frequency, int willingnessToPay, int dissatisfaction) {
    static final int MIN_RATING = 1;
    static final int MAX_RATING = 5;

    @JsonProperty(value = "score", access = JsonProperty.Access.READ_ONLY)
    public int score() {
        return severity + frequency + willingnessToPay + dissatisfaction;
    }
}
