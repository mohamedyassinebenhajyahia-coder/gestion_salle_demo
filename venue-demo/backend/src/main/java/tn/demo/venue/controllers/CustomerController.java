package tn.demo.venue.controllers;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import tn.demo.venue.entities.Customer;
import tn.demo.venue.repos.CustomerRepository;

import java.util.List;

@RestController
@RequestMapping("/api/v1/customers")
public class CustomerController {

    private final CustomerRepository customerRepo;

    public CustomerController(CustomerRepository customerRepo) {
        this.customerRepo = customerRepo;
    }

    @GetMapping
    public List<Customer> list(@RequestParam(required = false) String search) {
        if (search == null || search.isBlank()) return customerRepo.findAll();
        return customerRepo.search(search);
    }

    @GetMapping("/{id}")
    public Customer get(@PathVariable Long id) {
        return customerRepo.findById(id).orElseThrow();
    }

    @PostMapping
    public Customer create(@Valid @RequestBody Customer c) {
        return customerRepo.save(c);
    }

    @PutMapping("/{id}")
    public Customer update(@PathVariable Long id, @Valid @RequestBody Customer req) {
        Customer c = customerRepo.findById(id).orElseThrow();
        c.setFullName(req.getFullName());
        c.setPhone(req.getPhone());
        c.setCin(req.getCin());
        c.setEmail(req.getEmail());
        c.setNotes(req.getNotes());
        return customerRepo.save(c);
    }
}
