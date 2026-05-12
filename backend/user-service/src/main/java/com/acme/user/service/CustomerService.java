package com.acme.user.service;

import com.acme.user.dto.CustomerDtos.*;
import com.acme.user.entity.Customer;
import com.acme.user.exception.ApiException;
import com.acme.user.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository repository;

    @Transactional(readOnly = true)
    public Page<CustomerResponse> list(String search, Pageable pageable) {
        Page<Customer> page = (search == null || search.isBlank())
                ? repository.findAll(pageable)
                : repository.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(search, search, pageable);
        return page.map(this::toDto);
    }

    @Transactional(readOnly = true)
    public CustomerResponse get(UUID id) {
        return repository.findById(id).map(this::toDto)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Customer not found"));
    }

    @Transactional
    public CustomerResponse create(CustomerRequest req) {
        Customer customer = Customer.builder()
                .name(req.name())
                .email(req.email().toLowerCase())
                .phone(req.phone())
                .company(req.company())
                .status(req.status() == null ? "ACTIVE" : req.status())
                .build();
        return toDto(repository.save(customer));
    }

    @Transactional
    public CustomerResponse update(UUID id, CustomerRequest req) {
        Customer customer = repository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Customer not found"));
        customer.setName(req.name());
        customer.setEmail(req.email().toLowerCase());
        customer.setPhone(req.phone());
        customer.setCompany(req.company());
        if (req.status() != null) customer.setStatus(req.status());
        return toDto(repository.save(customer));
    }

    @Transactional
    public void delete(UUID id) {
        if (!repository.existsById(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Customer not found");
        }
        repository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public long count() { return repository.count(); }

    @Transactional(readOnly = true)
    public long countActive() { return repository.countByStatus("ACTIVE"); }

    private CustomerResponse toDto(Customer c) {
        return new CustomerResponse(c.getId(), c.getName(), c.getEmail(), c.getPhone(),
                c.getCompany(), c.getStatus(), c.getCreatedAt());
    }
}
