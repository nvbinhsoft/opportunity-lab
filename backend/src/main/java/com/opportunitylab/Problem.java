package com.opportunitylab;

import com.fasterxml.jackson.annotation.JsonInclude;

record Problem(String id, String title, String description, long createdAt,
               @JsonInclude(JsonInclude.Include.NON_NULL) ProblemAssessment assessment) {
    static final long MAX_CREATED_AT = 8_640_000_000_000_000L;

    Problem(String id, String title, String description, long createdAt) {
        this(id, title, description, createdAt, null);
    }
}
