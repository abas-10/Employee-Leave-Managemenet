package com.employeeleave.controller;

import com.employeeleave.entity.Department;
import com.employeeleave.service.DepartmentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/departments")
public class DepartmentController
{

    private final DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService)
    {
        this.departmentService = departmentService;
    }

    //=========================
    // ADD DEPARTMENT
    //=========================

    @PostMapping
    public Department addDepartment(@Valid @RequestBody Department department)
    {
        return departmentService.addDepartment(department);
    }

    //=========================
    // GET ALL DEPARTMENTS
    //=========================

    @GetMapping
    public List<Department> getAllDepartments()
    {
        return departmentService.getAllDepartments();
    }

    //=========================
    // GET DEPARTMENT BY ID
    //=========================

    @GetMapping("/{id}")
    public Department getDepartmentById(@PathVariable Integer id)
    {
        return departmentService.getDepartmentById(id);
    }

    //=========================
    // UPDATE DEPARTMENT
    //=========================

    @PutMapping("/{id}")
    public Department updateDepartment(
            @PathVariable Integer id,
            @Valid @RequestBody Department department)
    {
        return departmentService.updateDepartment(id, department);
    }

    //=========================
    // DELETE DEPARTMENT
    //=========================

    @DeleteMapping("/{id}")
    public String deleteDepartment(@PathVariable Integer id)
    {
        departmentService.deleteDepartment(id);
        return "Department deleted successfully";
    }

}
