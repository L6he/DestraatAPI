import express from "express";
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts";
import RatingsController from "../controllers/RatingsController.ts";
import CategoriesController from "../controllers/CategoriesController.ts";

const router = express.Router();

router.get("/", (req, res, next) => {
    /* #swagger.responses[200] = {
        description: 'List of all ratings',
        schema: [{ $ref: '#/definitions/Rating' }]
    } */
    next();
}, RatingsController.getAll);

router.get("/wad/:wadId", (req, res, next) => {
    /* #swagger.parameters['wadId'] = {
        in: 'path',
        required: true,
        type: 'string'
    } */
    /* #swagger.responses[200] = {
        description: 'Ratings for the specified WAD',
        schema: [{ $ref: '#/definitions/Rating' }]
    } */
    next();
}, RatingsController.getByWadId);

router.get("/wad/:wadId/average", (req, res, next) => {
    /* #swagger.parameters['wadId'] = {
        in: 'path',
        required: true,
        type: 'string'
    } */
    /* #swagger.responses[200] = {
        description: 'Average rating for the specified WAD',
        schema: {
            WadID: 'string',
            averageRating: 4.5,
            ratingCount: 2
        }
    } */
    next();
}, RatingsController.getAverageByWadId);

router.get("/user/:userId", (req, res, next) => {
    /* #swagger.parameters['userId'] = {
        in: 'path',
        required: true,
        type: 'string'
    } */
    /* #swagger.responses[200] = {
        description: 'Ratings for the specified user',
        schema: [{ $ref: '#/definitions/Rating' }]
    } */
    next();
}, RatingsController.getByUserID);

router.get("/:id", (req, res, next) => {
    /* #swagger.responses[200] = {
        description: 'Rating details',
        schema: { $ref: '#/definitions/Rating' }
    } */
    /* #swagger.responses[404] = {
        description: 'Rating not found',
        schema: { $ref: '#/definitions/ErrorResponse' }
    } */
    next();
}, RatingsController.getRating);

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


router.put("/:id", (req, res, next) => {
    /* #swagger.parameters['body'] = {
        in: 'body',
        required: true,
        schema: { $ref: '#/definitions/RatingValueUpdate' }
    } */
    /* #swagger.responses[200] = {
        description: 'Rating updated',
        schema: { $ref: '#/definitions/Rating' }
    } */
    /* #swagger.responses[400] = {
        description: 'Invalid rating value',
        schema: { $ref: '#/definitions/ErrorResponse' }
    } */
    /* #swagger.responses[404] = {
        description: 'Rating not found',
        schema: { $ref: '#/definitions/ErrorResponse' }
    } */
    next();
}, checkRequestBody, RatingsController.modifyByID);

router.delete("/:id",(req, res, next) => {
    /* #swagger.responses[204] = {
        description: 'Rating deleted'
    } */
    /* #swagger.responses[400] = {
        description: 'Rating ID is required',
        schema: { $ref: '#/definitions/ErrorResponse' }
    } */
    /* #swagger.responses[404] = {
        description: 'Rating not found',
        schema: { $ref: '#/definitions/ErrorResponse' }
    } */
    next();
}, RatingsController.deleteById);

export default router;
