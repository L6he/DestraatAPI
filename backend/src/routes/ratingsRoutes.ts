import express from "express";
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts";
import RatingsController from "../controllers/RatingsController.ts";

const router = express.Router();

router.post("/", (req, res, next) => {
    /* #swagger.parameters['body'] = {
        in: 'body',
        required: true,
        schema: { $ref: '#/definitions/NewRating' }
    } */
    /* #swagger.responses[201] = {
        description: 'Rating created',
        schema: { $ref: '#/definitions/Rating' }
    } */
    /* #swagger.responses[400] = {
        description: 'Invalid request body',
        schema: { $ref: '#/definitions/ErrorResponse' }
    } */
    /* #swagger.responses[404] = {
        description: 'WAD not found',
        schema: { $ref: '#/definitions/ErrorResponse' }
    } */
    next();
}, checkRequestBody, RatingsController.create);

export default router;
