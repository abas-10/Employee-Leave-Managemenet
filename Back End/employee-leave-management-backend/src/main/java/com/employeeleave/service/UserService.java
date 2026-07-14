package com.employeeleave.service;

import com.employeeleave.dto.UserRequest;
import com.employeeleave.dto.UserResponse;
import com.employeeleave.entity.User;
import com.employeeleave.exception.DuplicateResourceException;
import com.employeeleave.exception.InvalidOperationException;
import com.employeeleave.exception.ResourceNotFoundException;
import com.employeeleave.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class UserService
{

    private static final String USER_NOT_FOUND = "User not found";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder)
    {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    //==========================
    // ADD USER
    //==========================

    public UserResponse addUser(UserRequest request)
    {

        if (userRepository.existsByUsername(request.getUsername()))
        {
            throw new DuplicateResourceException("Username already exists");
        }

        if (request.getPassword() == null || request.getPassword().isBlank())
        {
            throw new InvalidOperationException("Password is required");
        }

        User user = new User();

        user.setFullName(request.getFullName());
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(normalizeRole(request.getRole()));

        return convertToResponse(userRepository.save(user));

    }

    //==========================
    // GET ALL USERS
    //==========================

    public List<UserResponse> getAllUsers()
    {

        List<UserResponse> list = new ArrayList<>();

        for (User user : userRepository.findAll())
        {
            list.add(convertToResponse(user));
        }

        return list;

    }

    //==========================
    // GET USER BY ID
    //==========================

    public UserResponse getUserById(Integer id)
    {

        return convertToResponse(findUser(id));

    }

    //==========================
    // UPDATE USER
    //==========================

    public UserResponse updateUser(Integer id, UserRequest request)
    {

        User existingUser = findUser(id);

        userRepository.findByUsername(request.getUsername())
                .filter(user -> !user.getUserId().equals(id))
                .ifPresent(user ->
                {
                    throw new DuplicateResourceException("Username already exists");
                });

        existingUser.setFullName(request.getFullName());
        existingUser.setUsername(request.getUsername());

        if (request.getPassword() != null && !request.getPassword().isBlank())
        {
            existingUser.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        existingUser.setRole(normalizeRole(request.getRole()));

        return convertToResponse(userRepository.save(existingUser));

    }

    //==========================
    // DELETE USER
    //==========================

    public void deleteUser(Integer id)
    {

        userRepository.delete(findUser(id));

    }

    private User findUser(Integer id)
    {

        return userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(USER_NOT_FOUND));

    }

    private String normalizeRole(String role)
    {

        if (role != null &&
                (role.equalsIgnoreCase("ADMIN") || role.equalsIgnoreCase("ROLE_ADMIN")))
        {
            return "ROLE_ADMIN";
        }

        return "ROLE_USER";

    }

    private UserResponse convertToResponse(User user)
    {

        UserResponse response = new UserResponse();

        response.setUserId(user.getUserId());
        response.setFullName(user.getFullName());
        response.setUsername(user.getUsername());
        response.setRole(user.getRole());

        return response;

    }

}
