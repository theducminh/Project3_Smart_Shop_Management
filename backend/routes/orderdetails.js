import express from "express";

import {
    getAllOrderDetails,
    getOrderDetailById,
    addOrderDetail,
    updateOrderDetail,
    deleteOrderDetail,
    getOrderDetailByIddetail
} from '../controllers/orderdetailsController.js';
const route = express.Router(); 



route.get('/:order_id/:product_id', getOrderDetailById);
route.put('/:order_id/:product_id', updateOrderDetail);
route.get('/:order_id', getAllOrderDetails);
route.delete('/:id', deleteOrderDetail);
route.get('/:id', getOrderDetailByIddetail);
route.post('/', addOrderDetail);    

export default route;
