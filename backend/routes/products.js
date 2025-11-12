import express from "express";


import{
   getAllProducts,
   getProductById,
   addProduct,
   updateProduct,
   deleteProduct
} from '../controllers/productsController.js';

const route = express.Router(); 

// Call route
route.get('/', getAllProducts);
route.get('/:product_id', getProductById);
route.delete('/:product_id', deleteProduct);
route.put('/:product_id', updateProduct);
route.post('/', addProduct);

export default route;
