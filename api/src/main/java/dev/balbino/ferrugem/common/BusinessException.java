package dev.balbino.ferrugem.common;

/** Regra de negócio violada (ex.: estoque insuficiente). Vira HTTP 409. */
public class BusinessException extends RuntimeException {
    public BusinessException(String message) {
        super(message);
    }
}
