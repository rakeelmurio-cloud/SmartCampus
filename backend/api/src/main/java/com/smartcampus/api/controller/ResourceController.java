package com.smartcampus.api.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcampus.api.model.Resource;
import com.smartcampus.api.service.ResourceService;

@RestController
@RequestMapping("/api/resources")
@CrossOrigin(origins = "*") // Allows React to talk to this API
public class ResourceController {

    @Autowired
    private ResourceService service;

    @GetMapping // Method 1: GET
    public List<Resource> getAll() { return service.getAll(); }

    @PostMapping // Method 2: POST
    public Resource create(@RequestBody Resource res) { return service.add(res); }

    @PutMapping("/{id}") // Method 3: PUT
    public Resource update(@PathVariable String id, @RequestBody Resource res) {
        return service.update(id, res);
    }

    @DeleteMapping("/{id}") // Method 4: DELETE
    public void delete(@PathVariable String id) { service.delete(id); }
}