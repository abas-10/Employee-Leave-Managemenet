package com.employeeleave.controller;

import com.employeeleave.dto.EmployeeRequest;
import com.employeeleave.dto.EmployeeResponse;
import com.employeeleave.service.EmployeeService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController
{

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService)
    {
        this.employeeService = employeeService;
    }

    @PostMapping
    public EmployeeResponse addEmployee(
            @Valid @RequestBody EmployeeRequest request)
    {
        return employeeService.addEmployee(request);
    }

    @GetMapping
    public List<EmployeeResponse> getAllEmployees()
    {
        return employeeService.getAllEmployees();
    }

    @GetMapping("/{id}")
    public EmployeeResponse getEmployeeById(@PathVariable Integer id)
    {
        return employeeService.getEmployeeById(id);
    }

    @GetMapping("/department/{departmentId}")
    public List<EmployeeResponse> getEmployeesByDepartment(
            @PathVariable Integer departmentId)
    {
        return employeeService.getEmployeesByDepartment(departmentId);
    }

    @PutMapping("/{id}")
    public EmployeeResponse updateEmployee(
            @PathVariable Integer id,
            @Valid @RequestBody EmployeeRequest request)
    {
        return employeeService.updateEmployee(id, request);
    }

    @DeleteMapping("/{id}")
    public String deleteEmployee(@PathVariable Integer id)
    {
        employeeService.deleteEmployee(id);
        return "Employee deleted successfully";
    }

}
