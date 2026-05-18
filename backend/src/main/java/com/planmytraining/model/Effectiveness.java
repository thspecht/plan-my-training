package com.planmytraining.model;

public enum Effectiveness {
    ZERO(0),
    LOW(25),
    MEDIUM(50),
    HIGH(75),
    FULL(100);

    private final int percent;

    Effectiveness(int percent) {
        this.percent = percent;
    }

    public int getPercent() {
        return percent;
    }
}
