import express from "express";
import { db } from "../db.ts";
import Utilities from "./Utilities.ts";
import { v7 as uuidv7 } from "uuid"; 
import { Category } from "../models/Category.ts";

const CategoriesController = {
    async create(req: express.Request, res: express.Response) {
        const requiredFields = ["CategoryName", "CategoryDescription"];
        const missingFields = requiredFields.filter(field => !req.body[field]);

        if (missingFields.length > 0) {
            return res.status(400).send({
                error: "Missing parameters, please review data.",
                missing: missingFields
            });
        }
    
        const result = await db.categories.create({
            id: uuidv7(),
            CategoryName: req.body.CategoryName,
            CategoryDescription: req.body.CategoryDescription
        });

        return res
    .location(`${Utilities.getBaseURL(req)}/categories/${result.id}`)
    .status(201)
    .send({ OK: "OK" });
    },

    async getAll(req: express.Request, res: express.Response) {
        const categories = await db.categories.findAll();
        console.log("getAll: ", categories);
        return res.status(200)
        .send(categories.map(
            ({id, CategoryName, CategoryDescription}) => {return {id, CategoryName, CategoryDescription}}
        ));
    },

    async getByID(req: express.Request, res: express.Response) {
        const category = await CategoriesController.getCategory(req, res)
        if (!category) {
            return
        }
        return res.status(200).send(category)
    },

    async modifyByID(req: express.Request, res: express.Response) {
        const requiredFields = ["CategoryName","CategoryDescription"]
        const missingFields = requiredFields.filter(field => !req.body[field]);
        if (missingFields.length > 0) {
            return res.status(400).send({
                error: "Missing parameters, please check it before you wreck it",
                missing: missingFields
            })
        }
        const categoryToBeModified = await CategoriesController.getCategory(req, res)
        if (!categoryToBeModified) {
            return res.status(404).send({error: "Category with this ID is not found:"+req.params.id})
        }
        const modifiedCategory = {
            CategoryName: req.body.CategoryName,
            CategoryDescription: req.body.CategoryDescription,
            updatedAt: new Date()
        }
        await db.categories.update(modifiedCategory, {
            where: 
            {id: req.params.id}
        })
        return res.location(`${Utilities.getBaseURL(req)}/categories/${categoryToBeModified}`)
        .status(201)
        .send(modifiedCategory)
    },

    async deleteByID (req: express.Request, res: express.Response) {
        const categoryToBeDeleted = await CategoriesController.getCategory(req, res);
        if (!categoryToBeDeleted) {
            return;
        }
        await categoryToBeDeleted.destroy();
        return res.status(204)
        .send(
            {
                error: "No content."
            }
        )
    },

    async getCategory(req: express.Request, res: express.Response) {
        let id: string = req.params.id as string
        const category = await db.categories.findByPk(id);
        if (!category) {
            res.status(404).send(
                {
                    error: `Category with this ID is not found. ${id}`
                }
            )
            return null;
        } 
        return category;
    }
}

export default CategoriesController;