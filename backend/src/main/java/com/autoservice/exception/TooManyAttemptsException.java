package com.autoservice.exception;

public class TooManyAttemptsException extends RuntimeException {
    public TooManyAttemptsException() {
        super("Твърде много неуспешни опити за вход. Опитайте по-късно.");
    }
}
