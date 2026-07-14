package com.employeeleave.controller;

import com.employeeleave.dto.LeaveRequestRequest;
import com.employeeleave.dto.LeaveRequestResponse;
import com.employeeleave.dto.LeaveStatusUpdateRequest;
import com.employeeleave.service.LeaveRequestService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leave-requests")
public class LeaveRequestController
{

    private final LeaveRequestService leaveRequestService;

    public LeaveRequestController(LeaveRequestService leaveRequestService)
    {
        this.leaveRequestService = leaveRequestService;
    }

    @PostMapping
    public LeaveRequestResponse addLeaveRequest(
            @Valid @RequestBody LeaveRequestRequest request)
    {
        return leaveRequestService.addLeaveRequest(request);
    }

    @GetMapping
    public List<LeaveRequestResponse> getAllLeaveRequests()
    {
        return leaveRequestService.getAllLeaveRequests();
    }

    @GetMapping("/{id}")
    public LeaveRequestResponse getLeaveRequestById(@PathVariable Integer id)
    {
        return leaveRequestService.getLeaveRequestById(id);
    }

    @GetMapping("/status/{status}")
    public List<LeaveRequestResponse> getLeaveRequestsByStatus(
            @PathVariable String status)
    {
        return leaveRequestService.getLeaveRequestsByStatus(status);
    }

    @GetMapping("/employee/{employeeId}")
    public List<LeaveRequestResponse> getLeaveRequestsByEmployee(
            @PathVariable Integer employeeId)
    {
        return leaveRequestService.getLeaveRequestsByEmployee(employeeId);
    }

    @PutMapping("/{id}")
    public LeaveRequestResponse updateLeaveRequest(
            @PathVariable Integer id,
            @Valid @RequestBody LeaveRequestRequest request)
    {
        return leaveRequestService.updateLeaveRequest(id, request);
    }

    @PutMapping("/{id}/status")
    public LeaveRequestResponse updateLeaveStatus(
            @PathVariable Integer id,
            @Valid @RequestBody LeaveStatusUpdateRequest request)
    {
        return leaveRequestService.updateLeaveStatus(id, request);
    }

    @DeleteMapping("/{id}")
    public String deleteLeaveRequest(@PathVariable Integer id)
    {
        leaveRequestService.deleteLeaveRequest(id);
        return "Leave Request deleted successfully";
    }

}
