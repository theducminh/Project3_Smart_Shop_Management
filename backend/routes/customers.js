import express from "express";

import {
    getAllCustomers,
    getCustomerById,   
    addCustomer,
    updateCustomer,
    deleteCustomer
} from '../controllers/customersController.js';
const route = express.Router(); 


// Call route
route.get('/', getAllCustomers);
route.get('/:customer_id', getCustomerById);
route.delete('/:customer_id', deleteCustomer);
route.put('/:customer_id', updateCustomer);
route.post('/', addCustomer);

export default route;
