// server/controllers/employeeController.js
import Employee from '../models/EmployeeModel.js';
import User from '../models/User.js';
import Role from '../models/Role.js';

// ✅ Register Employee
export const registerEmployee = async (req, res) => {
    try {
        const { userId, department, designation } = req.body;

        if (!userId || !department || !designation) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const existingEmployee = await Employee.findOne({ user: userId });
        if (existingEmployee) {
            return res.status(400).json({ message: 'Employee already registered' });
        }

        const newEmployee = new Employee({
            user: userId,
            department,
            designation,
        });

        await newEmployee.save();
        await newEmployee.populate('user', 'name email role');

        res.status(201).json({
            message: 'Employee registered successfully',
            employee: newEmployee,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// ✅ Get All Employees with Pagination
export const getAllEmployees = async (req, res) => {
    try {
        let { page = 1, limit = 10 } = req.query;
        page = parseInt(page);
        limit = parseInt(limit);

        const skip = (page - 1) * limit;

        const [employees, total] = await Promise.all([
            Employee.find()
                .populate({
                    path: 'user',
                    select: 'name email role',
                    populate: {
                        path: 'role',
                        select: 'name permissions',
                        populate: {
                            path: 'permissions',
                            select: 'name action',
                        },
                    },
                })
                .skip(skip)
                .limit(limit),
            Employee.countDocuments(),
        ]);

        res.status(200).json({
            message: 'Employees fetched successfully',
            employees,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
                hasNextPage: page * limit < total,
                hasPrevPage: page > 1,
            },
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// ✅ Update Employee
export const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params; // Employee ID
        const { department, designation, roleId } = req.body;

        const employee = await Employee.findById(id).populate('user');
        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        if (department) employee.department = department;
        if (designation) employee.designation = designation;

        if (roleId) {
            const role = await Role.findById(roleId);
            if (!role) return res.status(400).json({ message: 'Invalid role ID' });

            employee.user.role = roleId;
            await employee.user.save();
        }

        await employee.save();

        const updatedEmployee = await Employee.findById(id)
            .populate({
                path: 'user',
                select: 'name email role',
                populate: {
                    path: 'role',
                    select: 'name permissions',
                    populate: {
                        path: 'permissions',
                        select: 'name action',
                    },
                },
            });

        res.status(200).json({
            message: 'Employee updated successfully',
            employee: updatedEmployee,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// ✅ Delete Employee
export const deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        const employee = await Employee.findById(id);
        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        await User.findByIdAndDelete(employee.user);
        await employee.deleteOne();

        res.status(200).json({ message: 'Employee and linked User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
