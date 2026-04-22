package com.smartcampus.api.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Data
@Document(collection = "resources") // This becomes a collection in Compass
public class Resource {
    @Id
    private String id;
    private String name;
    private String type; // e.g., "Lab", "Lecture Hall"
    private int capacity;
    private String location;
    private String status; // e.g., "ACTIVE", "OUT_OF_SERVICE"
}