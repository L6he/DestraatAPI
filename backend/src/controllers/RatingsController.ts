import express from "express";
import { db } from "../db.ts";
import { v7 as uuidv7 } from "uuid";
import Utilities from "./Utilities.ts";

const RatingsController = {
    async create(req: express.Request, res: express.Response) {
        const { RatingValue, UserID, WadID } = req.body ?? {};

        if (
            !Number.isInteger(RatingValue) ||
            RatingValue < 1 ||
            RatingValue > 5 ||
            typeof UserID !== "string" ||
            !UserID.trim() ||
            typeof WadID !== "string" ||
            !WadID.trim()
        ) {
            return res.status(400).send({
                error: "RatingValue (1-5), UserID, and WadID are required."
            });
        }

        const wad = await db.wads.findByPk(WadID);
        if (!wad) {
            return res.status(404).send({
                error: `Wad not found with this ID: ${WadID}`
            });
        }

        const result = await db.ratings.create({
            id: uuidv7(),
            RatingValue,
            UserID,
            WadID
        });

        return res
        .location(`${Utilities.getBaseURL(req)}/ratings/${result.id}`)
        .sendStatus(201);
    },
    async getAll(req: express.Request, res: express.Response) {
        const ratings = await db.ratings.findAll();
        return res.status(200).send(
            ratings.map(({ id, RatingValue, UserID, WadID }) => ({
                id,
                RatingValue,
                UserID,
                WadID
            }))
        )
    },
    
    async getByID(req: express.Request, res: express.Response) {
        return RatingsController.getRating(req, res);
    },
    async getByWadId(req: express.Request, res: express.Response) {
        const wadId = req.params.wadId as string;
        const ratings = await db.ratings.findAll({
            where: { WadID: wadId }
        });

        return res.status(200).send(
            ratings.map(({ id, RatingValue, UserID, WadID }) => ({
                id,
                RatingValue,
                UserID,
                WadID
            }))
        );
    },

    async getByUserID(req: express.Request, res: express.Response) {
        const userId = req.params.userId as string;
        const ratings = await db.ratings.findAll({
            where: { UserID: userId }
        });

        return res.status(200).send(
            ratings.map(({ id, RatingValue, UserID, WadID }) => ({
                id,
                RatingValue,
                UserID,
                WadID
            }))
        );
    },

     async modifyByID(req: express.Request, res: express.Response) {
        const ratingID = req.params.id as string;
        const { RatingValue } = req.body ?? {};

        if (!ratingID || !Number.isInteger(RatingValue) || RatingValue < 1 || RatingValue > 5) {
            return res.status(400).send({
                error: "RatingValue (1-5) is required."
            });
        }

        const rating = await db.ratings.findByPk(ratingID);
        if (!rating) {
            return res.status(404).send({
                error: `Rating not found with ID ${ratingID}`
            });
        }

        await rating.update({ RatingValue });
        return res.status(200).send(rating);
    },

    async deleteById(req: express.Request, res: express.Response) {
        const ratingID = req.params.id as string;
        if (!ratingID) {
            return res.status(400).send({
                error: "Rating ID is required."
            });
        }

        const rating = await db.ratings.findByPk(ratingID);
        if (!rating) {
            return res.status(404).send({
                error: `Rating not found with ID ${ratingID}`
            });
        }

        await rating.destroy();
        return res.sendStatus(204);
    },

    async getAverageByWadId(req: express.Request, res: express.Response) {
        const wadId = req.params.wadId as string;
        const ratings = await db.ratings.findAll({
            where: { WadID: wadId },
            attributes: ["RatingValue"]
        });

        const ratingCount = ratings.length;
        const total = ratings.reduce(
            (sum, rating) => sum + rating.RatingValue,
            0
        );
        const averageRating = ratingCount === 0 ? 0 : total / ratingCount;

        return res.status(200).send({
            WadID: wadId,
            averageRating,
            ratingCount
        });
    },

    async getRating(req: express.Request, res: express.Response) {
        const ratingID = req.params.id as string;
        const rating = await db.ratings.findByPk(ratingID);
        if (!rating) {
            return res.status(404).send({
                error: `Rating not found with ID ${ratingID}`
            });
        }

        return res.status(200).send(rating);
    }
}

export default RatingsController;
