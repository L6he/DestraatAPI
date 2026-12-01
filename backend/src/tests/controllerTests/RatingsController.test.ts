import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";

const mocks = vi.hoisted(() => ({
    findByPk: vi.fn(),
    create: vi.fn(),
    findAll: vi.fn()
}));

vi.mock("../../db.ts", () => ({
    db: {
        wads: {
            findByPk: mocks.findByPk
        },
        ratings: {
            create: mocks.create,
            findAll: mocks.findAll
        }
    }
}));

import RatingsController from "../../controllers/RatingsController.ts";

describe("RatingsController", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("returns all ratings with status 200", async () => {
        const ratings = [
            { id: "rating-id", RatingValue: 4, UserID: "user-id", WadID: "wad-id" }
        ];
        mocks.findAll.mockResolvedValue(ratings);
        const req = {} as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.getAll(req, res);

        expect(mocks.findAll).toHaveBeenCalledOnce();
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.send).toHaveBeenCalledWith(ratings);
    });

    it("creates and returns a rating when the data and WAD are valid", async () => {
        const rating = {
            id: "rating-id",
            RatingValue: 4,
            UserID: "user-id",
            WadID: "wad-id"
        };
        mocks.findByPk.mockResolvedValue({ id: "wad-id" });
        mocks.create.mockResolvedValue(rating);

        const req = {
            protocol: "http",
            get: vi.fn(() => "localhost:8080"),
            body: {
                RatingValue: 4,
                UserID: "user-id",
                WadID: "wad-id"
            }
        } as Request;
        const res = {
            location: vi.fn().mockReturnThis(),
            sendStatus: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.create(req, res);

        expect(mocks.findByPk).toHaveBeenCalledWith("wad-id");
        expect(mocks.create).toHaveBeenCalledWith(expect.objectContaining({
            RatingValue: 4,
            UserID: "user-id",
            WadID: "wad-id"
        }));
        expect(res.location).toHaveBeenCalledWith("http://localhost:8080/ratings/rating-id");
        expect(res.sendStatus).toHaveBeenCalledWith(201);
    });

    it.each([
        undefined,
        { RatingValue: 6, UserID: "user-id", WadID: "wad-id" },
        { RatingValue: 4, UserID: "user-id" },
        { RatingValue: 4, UserID: " ", WadID: "wad-id" }
    ])("returns 400 for invalid or missing rating data: %s", async (body) => {
        const req = { body } as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.create(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(mocks.findByPk).not.toHaveBeenCalled();
        expect(mocks.create).not.toHaveBeenCalled();
    });

    it("returns 404 when the requested WAD does not exist", async () => {
        mocks.findByPk.mockResolvedValue(null);
        const req = {
            body: {
                RatingValue: 4,
                UserID: "user-id",
                WadID: "missing-wad-id"
            }
        } as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.create(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(mocks.create).not.toHaveBeenCalled();
    });
});
