package com.employeeleave.service;

import com.employeeleave.entity.LeaveType;
import com.employeeleave.exception.DuplicateResourceException;
import com.employeeleave.exception.ResourceNotFoundException;
import com.employeeleave.repository.LeaveTypeRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LeaveTypeService
{

    private final LeaveTypeRepository leaveTypeRepository;

    public LeaveTypeService(LeaveTypeRepository leaveTypeRepository)
    {
        this.leaveTypeRepository = leaveTypeRepository;
    }

    //========================================
    // ADD LEAVE TYPE
    //========================================

    public LeaveType addLeaveType(LeaveType leaveType)
    {

        leaveTypeRepository.findByLeaveTypeNameIgnoreCase(leaveType.getLeaveTypeName())
                .ifPresent(existing ->
                {
                    throw new DuplicateResourceException("Leave Type already exists");
                });

        if (leaveType.getIsActive() == null)
        {
            leaveType.setIsActive(true);
        }

        return leaveTypeRepository.save(leaveType);

    }

    //========================================
    // GET ALL LEAVE TYPES
    //========================================

    public List<LeaveType> getAllLeaveTypes()
    {
        return leaveTypeRepository.findAll();
    }

    //========================================
    // GET LEAVE TYPE BY ID
    //========================================

    public LeaveType getLeaveTypeById(Integer id)
    {

        return leaveTypeRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Leave Type not found"));

    }

    //========================================
    // UPDATE LEAVE TYPE
    //========================================

    public LeaveType updateLeaveType(Integer id, LeaveType leaveType)
    {

        LeaveType existingLeaveType = getLeaveTypeById(id);

        leaveTypeRepository.findByLeaveTypeNameIgnoreCase(leaveType.getLeaveTypeName())
                .filter(existing -> !existing.getLeaveTypeId().equals(id))
                .ifPresent(existing ->
                {
                    throw new DuplicateResourceException("Leave Type already exists");
                });

        existingLeaveType.setLeaveTypeName(leaveType.getLeaveTypeName());
        existingLeaveType.setMaximumDays(leaveType.getMaximumDays());
        existingLeaveType.setDescription(leaveType.getDescription());
        existingLeaveType.setIsActive(
                leaveType.getIsActive() == null ? true : leaveType.getIsActive());

        return leaveTypeRepository.save(existingLeaveType);

    }

    //========================================
    // DELETE LEAVE TYPE
    //========================================

    public void deleteLeaveType(Integer id)
    {
        leaveTypeRepository.delete(getLeaveTypeById(id));
    }

}
