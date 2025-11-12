import express from "express";

import {
    getAllEmployees,
    getEmployeeById,
    addEmployee,
    updateEmployee,
    deleteEmployee
} from '../controllers/employeesController.js';

const route = express.Router(); 

// GET tất cả nhân viên
route.get('/', getAllEmployees);

// GET một nhân viên theo ID
route.get('/:employee_id', getEmployeeById);

// POST: Thêm nhân viên
route.post('/', addEmployee);

// PUT: Cập nhật nhân viên
route.put('/:employee_id', updateEmployee);

// DELETE: Xoá nhân viên
route.delete('/:employee_id', deleteEmployee);

export default route;
