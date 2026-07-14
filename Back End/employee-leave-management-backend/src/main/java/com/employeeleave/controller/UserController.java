package com.employeeleave.controller;

import com.employeeleave.dto.UserRequest;
import com.employeeleave.dto.UserResponse;
import com.employeeleave.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController
{

    private final UserService userService;

    public UserController(UserService userService)
    {
        this.userService = userService;
    }

    @PostMapping
    public UserResponse addUser(@Valid @RequestBody UserRequest request)
    {
        return userService.addUser(request);
    }

    @GetMapping
    public List<UserResponse> getAllUsers()
    {
        return userService.getAllUsers();
    }

    @GetMapping("/{id}")
    public UserResponse getUserById(@PathVariable Integer id)
    {
        return userService.getUserById(id);
    }

    @PutMapping("/{id}")
    public UserResponse updateUser(
            @PathVariable Integer id,
            @Valid @RequestBody UserRequest request)
    {
        return userService.updateUser(id, request);
    }

    @DeleteMapping("/{id}")
    public String deleteUser(@PathVariable Integer id)
    {
        userService.deleteUser(id);
        return "User deleted successfully";
    }

}
