package com.evcharging.stationservice.exception;

public class GridOverloadException extends RuntimeException {
    private static final long serialVersionUID = 1L;

    public GridOverloadException(String message) {
        super(message);
    }
}
