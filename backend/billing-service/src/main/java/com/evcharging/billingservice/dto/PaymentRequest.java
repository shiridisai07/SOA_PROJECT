package com.evcharging.billingservice.dto;

public class PaymentRequest {

    private String paymentMethod; // CREDIT_CARD, UPI, WALLET
    private Double amount;

    public PaymentRequest() {
    }

    public PaymentRequest(String paymentMethod, Double amount) {
        this.paymentMethod = paymentMethod;
        this.amount = amount;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public Double getAmount() {
        return amount;
    }

    public void setAmount(Double amount) {
        this.amount = amount;
    }
}
