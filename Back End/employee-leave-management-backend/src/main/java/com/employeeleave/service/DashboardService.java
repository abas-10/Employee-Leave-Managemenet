package com.employeeleave.service;

import com.employeeleave.dto.DashboardResponse;
import com.employeeleave.repository.DepartmentRepository;
import com.employeeleave.repository.EmployeeRepository;
import com.employeeleave.repository.LeaveRequestRepository;
import com.employeeleave.repository.LeaveTypeRepository;
import com.employeeleave.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class DashboardService
{

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final LeaveRequestRepository leaveRequestRepository;

    public DashboardService(
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            EmployeeRepository employeeRepository,
            LeaveTypeRepository leaveTypeRepository,
            LeaveRequestRepository leaveRequestRepository)
    {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.employeeRepository = employeeRepository;
        this.leaveTypeRepository = leaveTypeRepository;
        this.leaveRequestRepository = leaveRequestRepository;
    }

    public DashboardResponse getDashboardSummary()
    {

        DashboardResponse response = new DashboardResponse();

        response.setTotalUsers(userRepository.count());
        response.setTotalDepartments(departmentRepository.count());
        response.setTotalEmployees(employeeRepository.count());
        response.setActiveEmployees(employeeRepository.countByIsActiveTrue());
        response.setTotalLeaveTypes(leaveTypeRepository.count());
        response.setPendingRequests(
                leaveRequestRepository.countByStatusIgnoreCase("PENDING"));
        response.setApprovedRequests(
                leaveRequestRepository.countByStatusIgnoreCase("APPROVED"));
        response.setRejectedRequests(
                leaveRequestRepository.countByStatusIgnoreCase("REJECTED"));

        return response;

    }

}
