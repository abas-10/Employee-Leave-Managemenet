package com.employeeleave.repository;

import com.employeeleave.entity.LeaveRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Integer>
{

    List<LeaveRequest> findByStatusIgnoreCase(String status);

    List<LeaveRequest> findByEmployeeEmployeeId(Integer employeeId);

    long countByStatusIgnoreCase(String status);

    @Query("SELECT CASE WHEN COUNT(l) > 0 THEN true ELSE false END " +
            "FROM LeaveRequest l " +
            "WHERE l.employee.employeeId = :employeeId " +
            "AND UPPER(l.status) <> 'REJECTED' " +
            "AND l.startDate <= :endDate " +
            "AND l.endDate >= :startDate")
    boolean existsOverlappingLeave(
            @Param("employeeId") Integer employeeId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT CASE WHEN COUNT(l) > 0 THEN true ELSE false END " +
            "FROM LeaveRequest l " +
            "WHERE l.employee.employeeId = :employeeId " +
            "AND l.leaveRequestId <> :leaveRequestId " +
            "AND UPPER(l.status) <> 'REJECTED' " +
            "AND l.startDate <= :endDate " +
            "AND l.endDate >= :startDate")
    boolean existsOverlappingLeaveExcludingId(
            @Param("employeeId") Integer employeeId,
            @Param("leaveRequestId") Integer leaveRequestId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

}
