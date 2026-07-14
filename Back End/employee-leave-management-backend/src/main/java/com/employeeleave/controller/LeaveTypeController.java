package com.employeeleave.controller;

import com.employeeleave.entity.LeaveType;
import com.employeeleave.service.LeaveTypeService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leave-types")
public class LeaveTypeController
{

    private final LeaveTypeService leaveTypeService;

    public LeaveTypeController(LeaveTypeService leaveTypeService)
    {
        this.leaveTypeService = leaveTypeService;
    }

    @PostMapping
    public LeaveType addLeaveType(@Valid @RequestBody LeaveType leaveType)
    {
        return leaveTypeService.addLeaveType(leaveType);
    }

    @GetMapping
    public List<LeaveType> getAllLeaveTypes()
    {
        return leaveTypeService.getAllLeaveTypes();
    }

    @GetMapping("/{id}")
    public LeaveType getLeaveTypeById(@PathVariable Integer id)
    {
        return leaveTypeService.getLeaveTypeById(id);
    }

    @PutMapping("/{id}")
    public LeaveType updateLeaveType(
            @PathVariable Integer id,
            @Valid @RequestBody LeaveType leaveType)
    {
        return leaveTypeService.updateLeaveType(id, leaveType);
    }

    @DeleteMapping("/{id}")
    public String deleteLeaveType(@PathVariable Integer id)
    {
        leaveTypeService.deleteLeaveType(id);
        return "Leave Type deleted successfully";
    }

}
