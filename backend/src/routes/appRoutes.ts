import express from "express";
import wadsRoutes from "./wadsRoutes.ts";
import usersRoutes from "./usersRoutes.ts";
import authRoutes from "./authRoutes.ts";
import categoriesRoutes from "./categoriesRoutes.ts";
import ratingsRoutes from "./ratingsRoutes.ts";
import CredentialsController from "../controllers/CredentialsController.ts";
import OwnershipsController from "../controllers/OwnershipsController.ts";
import CommentsController from "../controllers/CommentsController.ts";
import WadCommentsController from "../controllers/WadCommentsController.ts";
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts";
import RatingsController from "../controllers/RatingsController.ts";

export default (app: express.Express): void => {
    
    // Globaalne 500 vastus kõigile allolevatele otspunktidele
    app.use((req, res, next) => {
        /* #swagger.responses[500] = { 
            description: 'Internal Server Error' 
        } */
        next();
    });

    //WADs
    app.use("/wads", (req, res, next) => {
        // #swagger.tags = ['WADs']
        next();
    }, wadsRoutes);

    //Users
    app.use("/users", (req, res, next) => {
        // #swagger.tags = ['Users']
        next();
    }, usersRoutes);

    //Categories
    app.use("/categories", (req, res, next) => {
        // #swagger.tags = ['Categories']
        next();
    }, categoriesRoutes);

    //Ratings
    app.use("/ratings", (req, res, next) => {
        // #swagger.tags = ['Ratings']
        next();
    }, ratingsRoutes);
    
    //Authentication
    app.use("/authentication", (req, res, next) => {
        // #swagger.tags = ['Authentication']
        next();
    }, authRoutes);

    //Credentials
    app.route("/credentials")
        .get((req, res, next) => { /* #swagger.tags = ['Credentials'] */ next(); }, CredentialsController.getAll)
        .post(checkRequestBody, (req, res, next) => { /* #swagger.tags = ['Credentials'] */ next(); }, CredentialsController.create);

    app.route("/credentials/:id")
        .get((req, res, next) => { /* #swagger.tags = ['Credentials'] */ next(); }, CredentialsController.getByID)
        .delete((req, res, next) => { /* #swagger.tags = ['Credentials'] */ next(); }, CredentialsController.deleteByID)
        .put(checkRequestBody, (req, res, next) => { /* #swagger.tags = ['Credentials'] */ next(); }, CredentialsController.modifyByID);

    //Ownerships
    app.route("/ownerships")
        .get((req, res, next) => { /* #swagger.tags = ['Ownerships'] */ next(); }, OwnershipsController.getAll)
        .post(checkRequestBody, (req, res, next) => { /* #swagger.tags = ['Ownerships'] */ next(); }, OwnershipsController.create);

    app.route("/ownerships/:id")
        .get((req, res, next) => { /* #swagger.tags = ['Ownerships'] */ next(); }, OwnershipsController.getByID)
        .delete((req, res, next) => { /* #swagger.tags = ['Ownerships'] */ next(); }, OwnershipsController.deleteByID)
        .put(checkRequestBody, (req, res, next) => { /* #swagger.tags = ['Ownerships'] */ next(); }, OwnershipsController.modifyByID);

    //Comments
    app.route("/comments")
        .get((req, res, next) => { /* #swagger.tags = ['Comments'] */ next(); }, CommentsController.getAll)
        .post(checkRequestBody, (req, res, next) => { /* #swagger.tags = ['Comments'] */ next(); }, CommentsController.create);

    app.route("/comments/:id")
        .delete((req, res, next) => { /* #swagger.tags = ['Comments'] */ next(); }, CommentsController.remove)
        .patch(checkRequestBody, (req, res, next) => { /* #swagger.tags = ['Comments'] */ next(); }, CommentsController.hide)
        .get((req, res, next) => { /* #swagger.tags = ['Comments'] */ next(); }, CommentsController.getByID);

    //WadComments
    app.route("/wadcomments")
        .post(checkRequestBody, (req, res, next) => { /* #swagger.tags = ['WadComments'] */ next(); }, WadCommentsController.create)
        .get((req, res, next) => { /* #swagger.tags = ['WadComments'] */ next(); }, WadCommentsController.getAll);

    app.route("/wadcomments/:id")
        .get((req, res, next) => { /* #swagger.tags = ['WadComments'] */ next(); }, WadCommentsController.getByID)
        .put(checkRequestBody, (req, res, next) => { /* #swagger.tags = ['WadComments'] */ next(); }, WadCommentsController.modifyByID)
        .delete((req, res, next) => { /* #swagger.tags = ['WadComments'] */ next(); }, WadCommentsController.deleteByID);
}