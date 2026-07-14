package com.employeeleave.service;

import com.employeeleave.dto.EmployeeRequest;
import com.employeeleave.dto.EmployeeResponse;
import com.employeeleave.entity.Department;
import com.employeeleave.entity.Employee;
import com.employeeleave.exception.DuplicateResourceException;
import com.employeeleave.exception.ResourceNotFoundException;
import com.employeeleave.repository.DepartmentRepository;
import com.employeeleave.repository.EmployeeRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class EmployeeService
{

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;

    public EmployeeService(
            EmployeeRepository employeeRepository,
            DepartmentRepository departmentRepository)
    {
        this.employeeRepository = employeeRepository;
        this.departmentRepository = departmentRepository;
    }

    //========================================
    // ADD EMPLOYEE
    //========================================

    public EmployeeResponse addEmployee(EmployeeRequest request)
    {

        validateUniqueEmployee(request, null);

        Department department = findDepartment(request.getDepartmentId());

        Employee employee = new Employee();

        copyRequestToEmployee(request, employee, department);

        if (request.getIsActive() == null)
        {
            employee.setIsActive(true);
        }

        return convertToResponse(employeeRepository.save(employee));

    }

    //========================================
    // GET ALL EMPLOYEES
    //========================================

    public List<EmployeeResponse> getAllEmployees()
    {
        return convertList(employeeRepository.findAll());
    }

    //========================================
    // GET EMPLOYEE BY ID
    //========================================

    public EmployeeResponse getEmployeeById(Integer id)
    {
        return convertToResponse(findEmployee(id));
    }

    //========================================
    // GET EMPLOYEES BY DEPARTMENT
    //========================================

    public List<EmployeeResponse> getEmployeesByDepartment(Integer departmentId)
    {

        findDepartment(departmentId);

        return convertList(
                employeeRepository.findByDepartmentDepartmentId(departmentId));

    }

    //========================================
    // UPDATE EMPLOYEE
    //========================================

    public EmployeeResponse updateEmployee(Integer id, EmployeeRequest request)
    {

        Employee employee = findEmployee(id);

        validateUniqueEmployee(request, id);

        Department department = findDepartment(request.getDepartmentId());

        copyRequestToEmployee(request, employee, department);

        return convertToResponse(employeeRepository.save(employee));

    }

    //========================================
    // DELETE EMPLOYEE
    //========================================

    public void deleteEmployee(Integer id)
    {
        employeeRepository.delete(findEmployee(id));
    }

    private Employee findEmployee(Integer id)
    {

        return employeeRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Employee not found"));

    }

    private Department findDepartment(Integer id)
    {

        return departmentRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Department not found"));

    }

    private void validateUniqueEmployee(EmployeeRequest request, Integer currentId)
    {

        employeeRepository.findByEmployeeCodeIgnoreCase(request.getEmployeeCode())
                .filter(employee -> currentId == null || !employee.getEmployeeId().equals(currentId))
                .ifPresent(employee ->
                {
                    throw new DuplicateResourceException("Employee Code already exists");
                });

        employeeRepository.findByEmailIgnoreCase(request.getEmail())
                .filter(employee -> currentId == null || !employee.getEmployeeId().equals(currentId))
                .ifPresent(employee ->
                {
                    throw new DuplicateResourceException("Employee Email already exists");
                });

    }

    private void copyRequestToEmployee(
            EmployeeRequest request,
            Employee employee,
            Department department)
    {

        employee.setEmployeeCode(request.getEmployeeCode());
        employee.setFullName(request.getFullName());
        employee.setEmail(request.getEmail());
        employee.setPhone(request.getPhone());
        employee.setJobTitle(request.getJobTitle());
        employee.setHireDate(request.getHireDate());
        employee.setDepartment(department);

        if (request.getIsActive() != null)
        {
            employee.setIsActive(request.getIsActive());
        }

    }

    private List<EmployeeResponse> convertList(List<Employee> employees)
    {

        List<EmployeeResponse> list = new ArrayList<>();

        for (Employee employee : employees)
        {
            list.add(convertToResponse(employee));
        }

        return list;

    }

    private EmployeeResponse convertToResponse(Employee employee)
    {

        EmployeeResponse response = new EmployeeResponse();

        response.setEmployeeId(employee.getEmployeeId());
        response.setEmployeeCode(employee.getEmployeeCode());
        response.setFullName(employee.getFullName());
        response.setEmail(employee.getEmail());
        response.setPhone(employee.getPhone());
        response.setJobTitle(employee.getJobTitle());
        response.setHireDate(employee.getHireDate());
        response.setDepartmentId(employee.getDepartment().getDepartmentId());
        response.setDepartmentName(employee.getDepartment().getDepartmentName());
        response.setIsActive(employee.getIsActive());

        return response;

    }

}
