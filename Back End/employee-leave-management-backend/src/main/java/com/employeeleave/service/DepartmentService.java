package com.employeeleave.service;

import com.employeeleave.entity.Department;
import com.employeeleave.exception.DuplicateResourceException;
import com.employeeleave.exception.ResourceNotFoundException;
import com.employeeleave.repository.DepartmentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DepartmentService
{

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository)
    {
        this.departmentRepository = departmentRepository;
    }

    //========================================
    // ADD DEPARTMENT
    //========================================

    public Department addDepartment(Department department)
    {

        departmentRepository.findByDepartmentNameIgnoreCase(department.getDepartmentName())
                .ifPresent(existing ->
                {
                    throw new DuplicateResourceException("Department already exists");
                });

        return departmentRepository.save(department);

    }

    //========================================
    // GET ALL DEPARTMENTS
    //========================================

    public List<Department> getAllDepartments()
    {
        return departmentRepository.findAll();
    }

    //========================================
    // GET DEPARTMENT BY ID
    //========================================

    public Department getDepartmentById(Integer id)
    {

        return departmentRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Department not found"));

    }

    //========================================
    // UPDATE DEPARTMENT
    //========================================

    public Department updateDepartment(Integer id, Department department)
    {

        Department existingDepartment = getDepartmentById(id);

        departmentRepository.findByDepartmentNameIgnoreCase(department.getDepartmentName())
                .filter(existing -> !existing.getDepartmentId().equals(id))
                .ifPresent(existing ->
                {
                    throw new DuplicateResourceException("Department already exists");
                });

        existingDepartment.setDepartmentName(department.getDepartmentName());
        existingDepartment.setDescription(department.getDescription());

        return departmentRepository.save(existingDepartment);

    }

    //========================================
    // DELETE DEPARTMENT
    //========================================

    public void deleteDepartment(Integer id)
    {
        departmentRepository.delete(getDepartmentById(id));
    }

}
