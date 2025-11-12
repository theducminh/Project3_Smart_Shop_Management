import express from "express";

import {
    getAllSuppliers,
    getSupplierById,
    addSupplier,
    updateSupplier,
    deleteSupplier
} from '../controllers/suppliersController.js';
// Call route

const route = express.Router(); 


route.get('/', getAllSuppliers);
route.get('/:supplier_id', getSupplierById);
route.delete('/:supplier_id', deleteSupplier);
route.put('/:supplier_id', updateSupplier);
route.post('/', addSupplier);

export default route;
