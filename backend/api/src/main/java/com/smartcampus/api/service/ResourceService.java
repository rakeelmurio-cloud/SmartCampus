package com.smartcampus.api.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.smartcampus.api.model.Resource;
import com.smartcampus.api.repository.ResourceRepository;

@Service
public class ResourceService {
    @Autowired
    private ResourceRepository repository;

    public List<Resource> getAll() { return repository.findAll(); }
    public Resource add(Resource res) { return repository.save(res); }
    public void delete(String id) { repository.deleteById(id); }
    
    public Resource update(String id, Resource newData) {
        newData.setId(id);
        return repository.save(newData);
    }
}