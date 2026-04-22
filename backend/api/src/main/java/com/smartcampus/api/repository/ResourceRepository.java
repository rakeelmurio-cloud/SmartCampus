package com.smartcampus.api.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.smartcampus.api.model.Resource;

@Repository
public interface ResourceRepository extends MongoRepository<Resource, String> {
    // You can add custom search methods here later
}