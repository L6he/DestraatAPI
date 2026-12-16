import express from "express";
import { db } from "../db.ts";
import Utilities from "./Utilities.ts";
import { v7 as uuidv7 } from "uuid";
import type { Ownership } from "../models/Ownership.ts";

const OwnershipsController = {
    async getOwnership(req: express.Request, res: express.Response) {
        const ownershipID = String(req.params.id);
        const ownership = await db.ownerships.findByPk(ownershipID);
        if (!ownership) {
            res.status(404).send({ error: "Ownership not found with ID " + ownershipID });
            return null;
        }
        return ownership;
    },

    async create(req: express.Request, res: express.Response) {
        try {
            const { OwnershipName, OwnershipDescription, WadIDs, UserID } = req.body ?? {};

            if (!OwnershipName || !WadIDs || !UserID) {
                return res.status(400).send({
                    error: "Missing parameters, please review data."
                });
            }

            if (db.users?.findByPk) {
                const user = await db.users.findByPk(String(UserID));
                if (!user) {
                    return res.status(404).send({
                        error: "User not found with ID " + UserID
                    });
                }
            }

            const normalizedWadIds = Array.isArray(WadIDs)
                ? WadIDs
                : typeof WadIDs === "string"
                    ? WadIDs.split(",").map((item) => item.trim()).filter(Boolean)
                    : WadIDs;

            const result = await db.ownerships.create({
                id: uuidv7(),
                OwnershipName,
                OwnershipDescription: OwnershipDescription ?? null,
                WadIDs: normalizedWadIds,
                UserID,
                createdAt: new Date(),
                updatedAt: new Date()
            } as Ownership);

            return res
                .location(`${Utilities.getBaseURL(req)}/ownerships/${result.id}`)
                .status(201)
                .send(result);
        } catch (err: any) {
            if (err?.name === "SequelizeForeignKeyConstraintError") {
                return res.status(400).send({
                    error: "Invalid UserID: referenced user does not exist."
                });
            }
            if (err?.name === "SequelizeValidationError" || err?.name === "SyntaxError") {
                return res.status(400).send({
                    error: "Invalid input data."
                });
            }
            return res.status(500).send({
                error: "Internal Server Error"
            });
        }
    },

    async deleteByID(req: express.Request, res: express.Response) {
        try {
            const ownershipToBeDeleted = await OwnershipsController.getOwnership(req, res);
            if (!ownershipToBeDeleted) {
                return;
            }
            await ownershipToBeDeleted.destroy();
            return res.sendStatus(204);
        } catch {
            return res.status(500).send({
                error: "Internal Server Error"
            });
        }
    },

    async modifyByID(req: express.Request, res: express.Response) {
        try {
            if (!req.params.id || !req.body) {
                return res.status(400).send({
                    error: "Missing parameters, please review data."
                });
            }

            const ownershipToBeModified = await OwnershipsController.getOwnership(req, res);
            if (!ownershipToBeModified) {
                return;
            }

            const { OwnershipName, OwnershipDescription, WadIDs, UserID, createdAt } = req.body;

            if (UserID && db.users?.findByPk) {
                const user = await db.users.findByPk(String(UserID));
                if (!user) {
                    return res.status(404).send({
                        error: "User not found with ID " + UserID
                    });
                }
            }

            const normalizedWadIds = WadIDs === undefined
                ? ownershipToBeModified.WadIDs
                : Array.isArray(WadIDs)
                    ? WadIDs
                    : typeof WadIDs === "string"
                        ? WadIDs.split(",").map((item) => item.trim()).filter(Boolean)
                        : WadIDs;

            const modifiedOwnership = {
                OwnershipName: OwnershipName ?? ownershipToBeModified.OwnershipName,
                OwnershipDescription: OwnershipDescription !== undefined
                    ? OwnershipDescription
                    : ownershipToBeModified.OwnershipDescription,
                WadIDs: normalizedWadIds,
                UserID: UserID ?? ownershipToBeModified.UserID,
                createdAt: createdAt ?? ownershipToBeModified.createdAt,
                updatedAt: new Date(),
            } as Ownership;

            await db.ownerships.update(modifiedOwnership, {
                where: {
                    id: req.params.id
                }
            });

            const updatedOwnership = await db.ownerships.findByPk(String(req.params.id));

            return res
                .location(`${Utilities.getBaseURL(req)}/ownerships/${req.params.id}`)
                .status(200)
                .send(updatedOwnership ?? { ...modifiedOwnership, id: String(req.params.id) });
        } catch (err: any) {
            if (err?.name === "SequelizeForeignKeyConstraintError") {
                return res.status(400).send({
                    error: "Invalid UserID: referenced user does not exist."
                });
            }
            return res.status(500).send({
                error: "Internal Server Error"
            });
        }
    },

    async getAll(req: express.Request, res: express.Response) {
        try {
            const ownerships = await db.ownerships.findAll();
            return res.status(200)
                .send(ownerships.map(
                    ({ id, UserID }: any) => ({ id, UserID })
                ));
        } catch {
            return res.status(500).send({
                error: "Internal Server Error"
            });
        }
    },

    async getByID(req: express.Request, res: express.Response) {
        try {
            const ownership = await OwnershipsController.getOwnership(req, res);
            if (!ownership) {
                return;
            }
            return res.status(200).send(ownership);
        } catch {
            return res.status(500).send({
                error: "Internal Server Error"
            });
        }
    }
};

export default OwnershipsController;
