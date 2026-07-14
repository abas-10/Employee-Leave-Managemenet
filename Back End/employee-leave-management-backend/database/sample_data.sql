-- Run this only after the Spring Boot application has started at least once,
-- because Hibernate creates the tables automatically.

INSERT INTO departments (department_name, description)
VALUES
    ('Human Resources', 'Handles employees and company policies'),
    ('Information Technology', 'Handles software, hardware, and technical support'),
    ('Finance', 'Handles company finance and accounting')
ON CONFLICT (department_name) DO NOTHING;

INSERT INTO leave_types (leave_type_name, maximum_days, description, is_active)
VALUES
    ('Annual Leave', 30, 'Paid annual vacation leave', true),
    ('Sick Leave', 14, 'Leave for illness or medical recovery', true),
    ('Emergency Leave', 5, 'Short leave for urgent personal matters', true)
ON CONFLICT (leave_type_name) DO NOTHING;
