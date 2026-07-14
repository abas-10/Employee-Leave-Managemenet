package com.employeeleave.service;

import com.employeeleave.dto.LeaveRequestRequest;
import com.employeeleave.dto.LeaveRequestResponse;
import com.employeeleave.dto.LeaveStatusUpdateRequest;
import com.employeeleave.entity.Employee;
import com.employeeleave.entity.LeaveRequest;
import com.employeeleave.entity.LeaveType;
import com.employeeleave.entity.User;
import com.employeeleave.exception.InvalidOperationException;
import com.employeeleave.exception.ResourceNotFoundException;
import com.employeeleave.repository.EmployeeRepository;
import com.employeeleave.repository.LeaveRequestRepository;
import com.employeeleave.repository.LeaveTypeRepository;
import com.employeeleave.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
public class LeaveRequestService
{

    private final LeaveRequestRepository leaveRequestRepository;
    private final EmployeeRepository employeeRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final UserRepository userRepository;

    public LeaveRequestService(
            LeaveRequestRepository leaveRequestRepository,
            EmployeeRepository employeeRepository,
            LeaveTypeRepository leaveTypeRepository,
            UserRepository userRepository)
    {
        this.leaveRequestRepository = leaveRequestRepository;
        this.employeeRepository = employeeRepository;
        this.leaveTypeRepository = leaveTypeRepository;
        this.userRepository = userRepository;
    }

    //========================================
    // ADD LEAVE REQUEST
    //========================================

    public LeaveRequestResponse addLeaveRequest(LeaveRequestRequest request)
    {

        Employee employee = findEmployee(request.getEmployeeId());
        LeaveType leaveType = findLeaveType(request.getLeaveTypeId());

        int totalDays = validateRequest(request, leaveType);

        if (leaveRequestRepository.existsOverlappingLeave(
                employee.getEmployeeId(),
                request.getStartDate(),
                request.getEndDate()))
        {
            throw new InvalidOperationException(
                    "Employee already has a leave request for the selected dates");
        }

        LeaveRequest leaveRequest = new LeaveRequest();

        leaveRequest.setEmployee(employee);
        leaveRequest.setLeaveType(leaveType);
        leaveRequest.setStartDate(request.getStartDate());
        leaveRequest.setEndDate(request.getEndDate());
        leaveRequest.setTotalDays(totalDays);
        leaveRequest.setReason(request.getReason());
        leaveRequest.setStatus("PENDING");
        leaveRequest.setAppliedDate(LocalDate.now());

        return convertToResponse(leaveRequestRepository.save(leaveRequest));

    }

    //========================================
    // GET ALL LEAVE REQUESTS
    //========================================

    public List<LeaveRequestResponse> getAllLeaveRequests()
    {

        List<LeaveRequest> requests = leaveRequestRepository.findAll(
                Sort.by(Sort.Direction.DESC, "leaveRequestId"));

        return convertList(requests);

    }

    //========================================
    // GET LEAVE REQUEST BY ID
    //========================================

    public LeaveRequestResponse getLeaveRequestById(Integer id)
    {
        return convertToResponse(findLeaveRequest(id));
    }

    //========================================
    // GET REQUESTS BY STATUS
    //========================================

    public List<LeaveRequestResponse> getLeaveRequestsByStatus(String status)
    {

        String normalizedStatus = normalizeStatus(status);

        return convertList(
                leaveRequestRepository.findByStatusIgnoreCase(normalizedStatus));

    }

    //========================================
    // GET REQUESTS BY EMPLOYEE
    //========================================

    public List<LeaveRequestResponse> getLeaveRequestsByEmployee(Integer employeeId)
    {

        findEmployee(employeeId);

        return convertList(
                leaveRequestRepository.findByEmployeeEmployeeId(employeeId));

    }

    //========================================
    // UPDATE LEAVE REQUEST
    //========================================

    public LeaveRequestResponse updateLeaveRequest(
            Integer id,
            LeaveRequestRequest request)
    {

        LeaveRequest leaveRequest = findLeaveRequest(id);

        if (!"PENDING".equalsIgnoreCase(leaveRequest.getStatus()))
        {
            throw new InvalidOperationException(
                    "Only pending leave requests can be edited");
        }

        Employee employee = findEmployee(request.getEmployeeId());
        LeaveType leaveType = findLeaveType(request.getLeaveTypeId());

        int totalDays = validateRequest(request, leaveType);

        if (leaveRequestRepository.existsOverlappingLeaveExcludingId(
                employee.getEmployeeId(),
                leaveRequest.getLeaveRequestId(),
                request.getStartDate(),
                request.getEndDate()))
        {
            throw new InvalidOperationException(
                    "Employee already has a leave request for the selected dates");
        }

        leaveRequest.setEmployee(employee);
        leaveRequest.setLeaveType(leaveType);
        leaveRequest.setStartDate(request.getStartDate());
        leaveRequest.setEndDate(request.getEndDate());
        leaveRequest.setTotalDays(totalDays);
        leaveRequest.setReason(request.getReason());

        return convertToResponse(leaveRequestRepository.save(leaveRequest));

    }

    //========================================
    // APPROVE OR REJECT LEAVE REQUEST
    //========================================

    public LeaveRequestResponse updateLeaveStatus(
            Integer id,
            LeaveStatusUpdateRequest request)
    {

        LeaveRequest leaveRequest = findLeaveRequest(id);

        if (!"PENDING".equalsIgnoreCase(leaveRequest.getStatus()))
        {
            throw new InvalidOperationException(
                    "This leave request has already been reviewed");
        }

        String status = normalizeDecisionStatus(request.getStatus());

        leaveRequest.setStatus(status);
        leaveRequest.setAdminComment(request.getAdminComment());
        leaveRequest.setDecisionDate(LocalDate.now());
        leaveRequest.setReviewedBy(getCurrentUser());

        return convertToResponse(leaveRequestRepository.save(leaveRequest));

    }

    //========================================
    // DELETE LEAVE REQUEST
    //========================================

    public void deleteLeaveRequest(Integer id)
    {

        LeaveRequest leaveRequest = findLeaveRequest(id);

        if (!"PENDING".equalsIgnoreCase(leaveRequest.getStatus()))
        {
            throw new InvalidOperationException(
                    "Only pending leave requests can be deleted");
        }

        leaveRequestRepository.delete(leaveRequest);

    }

    private Employee findEmployee(Integer id)
    {

        return employeeRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Employee not found"));

    }

    private LeaveType findLeaveType(Integer id)
    {

        return leaveTypeRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Leave Type not found"));

    }

    private LeaveRequest findLeaveRequest(Integer id)
    {

        return leaveRequestRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Leave Request not found"));

    }

    private int validateRequest(
            LeaveRequestRequest request,
            LeaveType leaveType)
    {

        if (Boolean.FALSE.equals(leaveType.getIsActive()))
        {
            throw new InvalidOperationException("Selected Leave Type is inactive");
        }

        if (request.getEndDate().isBefore(request.getStartDate()))
        {
            throw new InvalidOperationException(
                    "End Date cannot be before Start Date");
        }

        int totalDays = (int) ChronoUnit.DAYS.between(
                request.getStartDate(),
                request.getEndDate()) + 1;

        if (totalDays > leaveType.getMaximumDays())
        {
            throw new InvalidOperationException(
                    "Requested days exceed the maximum days for this Leave Type");
        }

        return totalDays;

    }

    private String normalizeStatus(String status)
    {

        String normalized = status.trim().toUpperCase();

        if (!normalized.equals("PENDING") &&
                !normalized.equals("APPROVED") &&
                !normalized.equals("REJECTED"))
        {
            throw new InvalidOperationException(
                    "Status must be PENDING, APPROVED, or REJECTED");
        }

        return normalized;

    }

    private String normalizeDecisionStatus(String status)
    {

        String normalized = status.trim().toUpperCase();

        if (!normalized.equals("APPROVED") &&
                !normalized.equals("REJECTED"))
        {
            throw new InvalidOperationException(
                    "Status must be APPROVED or REJECTED");
        }

        return normalized;

    }

    private User getCurrentUser()
    {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || authentication.getName() == null)
        {
            throw new ResourceNotFoundException("Authenticated user not found");
        }

        return userRepository.findByUsername(authentication.getName())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Authenticated user not found"));

    }

    private List<LeaveRequestResponse> convertList(List<LeaveRequest> requests)
    {

        List<LeaveRequestResponse> list = new ArrayList<>();

        for (LeaveRequest leaveRequest : requests)
        {
            list.add(convertToResponse(leaveRequest));
        }

        return list;

    }

    private LeaveRequestResponse convertToResponse(LeaveRequest leaveRequest)
    {

        LeaveRequestResponse response = new LeaveRequestResponse();

        response.setLeaveRequestId(leaveRequest.getLeaveRequestId());

        response.setEmployeeId(leaveRequest.getEmployee().getEmployeeId());
        response.setEmployeeCode(leaveRequest.getEmployee().getEmployeeCode());
        response.setEmployeeName(leaveRequest.getEmployee().getFullName());

        response.setDepartmentId(
                leaveRequest.getEmployee().getDepartment().getDepartmentId());
        response.setDepartmentName(
                leaveRequest.getEmployee().getDepartment().getDepartmentName());

        response.setLeaveTypeId(leaveRequest.getLeaveType().getLeaveTypeId());
        response.setLeaveTypeName(leaveRequest.getLeaveType().getLeaveTypeName());

        response.setStartDate(leaveRequest.getStartDate());
        response.setEndDate(leaveRequest.getEndDate());
        response.setTotalDays(leaveRequest.getTotalDays());
        response.setReason(leaveRequest.getReason());
        response.setStatus(leaveRequest.getStatus());
        response.setAppliedDate(leaveRequest.getAppliedDate());
        response.setDecisionDate(leaveRequest.getDecisionDate());
        response.setAdminComment(leaveRequest.getAdminComment());

        if (leaveRequest.getReviewedBy() != null)
        {
            response.setReviewedByUserId(
                    leaveRequest.getReviewedBy().getUserId());
            response.setReviewedByName(
                    leaveRequest.getReviewedBy().getFullName());
        }

        return response;

    }

}
