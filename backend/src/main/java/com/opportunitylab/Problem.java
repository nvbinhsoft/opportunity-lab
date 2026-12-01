package com.opportunitylab;

record Problem(String id, String title, String description, long createdAt) {
    static final long MAX_CREATED_AT = 8_640_000_000_000_000L;
}
