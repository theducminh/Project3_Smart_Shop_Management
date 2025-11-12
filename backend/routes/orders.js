import express from "express";

import {
    getAllOrders,
    getOrderById,
    addOrder,
    updateOrder,
    deleteOrder
} from '../controllers/ordersController.js';
const route = express.Router(); 

route.get('/', getAllOrders);
route.get('/:order_id', getOrderById);
route.post('/', addOrder);
route.put('/:order_id', updateOrder);
route.delete('/:order_id', deleteOrder);

export default route;
