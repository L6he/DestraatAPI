import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";

const mocks = vi.hoisted(() => ({
    findWadByPk: vi.fn(),
    findRatingByPk: vi.fn(),
    create: vi.fn(),
    findAll: vi.fn()
}));

vi.mock("../../db.ts", () => ({
    db: {
        wads: {
            findByPk: mocks.findWadByPk
        },
        ratings: {
            findByPk: mocks.findRatingByPk,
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

    it("returns all ratings for a WAD with status 200", async () => {
        const ratings = [
            { id: "rating-id", RatingValue: 4, UserID: "user-id", WadID: "wad-id" }
        ];
        mocks.findAll.mockResolvedValue(ratings);
        const req = { params: { wadId: "wad-id" } } as unknown as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.getByWadId(req, res);

        expect(mocks.findAll).toHaveBeenCalledWith({ where: { WadID: "wad-id" } });
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.send).toHaveBeenCalledWith(ratings);
    });

    it("returns an empty list when a WAD has no ratings", async () => {
        mocks.findAll.mockResolvedValue([]);
        const req = { params: { wadId: "wad-id" } } as unknown as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.getByWadId(req, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.send).toHaveBeenCalledWith([]);
    });

    it("returns the average rating for a WAD", async () => {
        mocks.findAll.mockResolvedValue([
            { RatingValue: 4 },
            { RatingValue: 5 },
            { RatingValue: 3 }
        ]);
        const req = { params: { wadId: "wad-id" } } as unknown as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.getAverageByWadId(req, res);

        expect(mocks.findAll).toHaveBeenCalledWith({
            where: { WadID: "wad-id" },
            attributes: ["RatingValue"]
        });
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.send).toHaveBeenCalledWith({
            WadID: "wad-id",
            averageRating: 4,
            ratingCount: 3
        });
    });

    it("returns zero when a WAD has no ratings", async () => {
        mocks.findAll.mockResolvedValue([]);
        const req = { params: { wadId: "wad-id" } } as unknown as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.getAverageByWadId(req, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.send).toHaveBeenCalledWith({
            WadID: "wad-id",
            averageRating: 0,
            ratingCount: 0
        });
    });

    it("returns all ratings for a user with status 200", async () => {
        const ratings = [
            { id: "rating-id", RatingValue: 4, UserID: "user-id", WadID: "wad-id" }
        ];
        mocks.findAll.mockResolvedValue(ratings);
        const req = { params: { userId: "user-id" } } as unknown as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.getByUserID(req, res);

        expect(mocks.findAll).toHaveBeenCalledWith({ where: { UserID: "user-id" } });
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.send).toHaveBeenCalledWith(ratings);
    });

    it("returns an empty list when a user has no ratings", async () => {
        mocks.findAll.mockResolvedValue([]);
        const req = { params: { userId: "user-id" } } as unknown as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.getByUserID(req, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.send).toHaveBeenCalledWith([]);
    });

    it("returns a rating by ID with status 200", async () => {
        const rating = {
            id: "rating-id",
            RatingValue: 4,
            UserID: "user-id",
            WadID: "wad-id"
        };
        mocks.findRatingByPk.mockResolvedValue(rating);
        const req = { params: { id: "rating-id" } } as unknown as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.getByID(req, res);

        expect(mocks.findRatingByPk).toHaveBeenCalledWith("rating-id");
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.send).toHaveBeenCalledWith(rating);
    });

    it("returns a rating through getRating with status 200", async () => {
        const rating = {
            id: "rating-id",
            RatingValue: 4,
            UserID: "user-id",
            WadID: "wad-id"
        };
        mocks.findRatingByPk.mockResolvedValue(rating);
        const req = { params: { id: "rating-id" } } as unknown as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.getRating(req, res);

        expect(mocks.findRatingByPk).toHaveBeenCalledWith("rating-id");
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.send).toHaveBeenCalledWith(rating);
    });

    it("returns 404 when the rating ID does not exist", async () => {
        mocks.findRatingByPk.mockResolvedValue(null);
        const req = { params: { id: "missing-rating-id" } } as unknown as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.getByID(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
    });

    it("updates an existing rating value by ID", async () => {
        const rating = {
            id: "rating-id",
            RatingValue: 4,
            UserID: "user-id",
            WadID: "wad-id",
            update: vi.fn().mockImplementation(async (values) => Object.assign(rating, values))
        };
        mocks.findRatingByPk.mockResolvedValue(rating);
        const req = {
            params: { id: "rating-id" },
            body: { RatingValue: 5 }
        } as unknown as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.modifyByID(req, res);

        expect(mocks.findRatingByPk).toHaveBeenCalledWith("rating-id");
        expect(rating.update).toHaveBeenCalledWith({ RatingValue: 5 });
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.send).toHaveBeenCalledWith(rating);
    });

    it("returns 404 when modifying a rating that does not exist", async () => {
        mocks.findRatingByPk.mockResolvedValue(null);
        const req = {
            params: { id: "missing-rating-id" },
            body: { RatingValue: 5 }
        } as unknown as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.modifyByID(req, res);

        expect(mocks.findRatingByPk).toHaveBeenCalledWith("missing-rating-id");
        expect(res.status).toHaveBeenCalledWith(404);
    });

    it("deletes an existing rating by ID with status 204", async () => {
        const rating = { destroy: vi.fn().mockResolvedValue(undefined) };
        mocks.findRatingByPk.mockResolvedValue(rating);
        const req = { params: { id: "rating-id" } } as unknown as Request;
        const res = {
            sendStatus: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.deleteById(req, res);

        expect(mocks.findRatingByPk).toHaveBeenCalledWith("rating-id");
        expect(rating.destroy).toHaveBeenCalledOnce();
        expect(res.sendStatus).toHaveBeenCalledWith(204);
    });

    it("returns 404 when deleting a rating that does not exist", async () => {
        mocks.findRatingByPk.mockResolvedValue(null);
        const req = { params: { id: "missing-rating-id" } } as unknown as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.deleteById(req, res);

        expect(mocks.findRatingByPk).toHaveBeenCalledWith("missing-rating-id");
        expect(res.status).toHaveBeenCalledWith(404);
    });

    it("returns 400 when deleting without a rating ID", async () => {
        const req = { params: {} } as unknown as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.deleteById(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(mocks.findRatingByPk).not.toHaveBeenCalled();
    });

    it.each([undefined, {}, { RatingValue: 0 }, { RatingValue: 6 }, { RatingValue: 4.5 }])(
        "returns 400 for an invalid rating update: %s",
        async (body) => {
            const req = {
                params: { id: "rating-id" },
                body
            } as unknown as Request;
            const res = {
                status: vi.fn().mockReturnThis(),
                send: vi.fn().mockReturnThis()
            } as unknown as Response;

            await RatingsController.modifyByID(req, res);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(mocks.findRatingByPk).not.toHaveBeenCalled();
        }
    );

    it("creates and returns a rating when the data and WAD are valid", async () => {
        const rating = {
            id: "rating-id",
            RatingValue: 4,
            UserID: "user-id",
            WadID: "wad-id"
        };
        mocks.findWadByPk.mockResolvedValue({ id: "wad-id" });
        mocks.create.mockResolvedValue(rating);

        const req = {
            protocol: "http",
            get: vi.fn(() => "localhost:8080"),
            body: {
                RatingValue: 4,
                UserID: "user-id",
                WadID: "wad-id"
            }
        } as unknown as Request;
        const res = {
            location: vi.fn().mockReturnThis(),
            sendStatus: vi.fn().mockReturnThis()
        } as unknown as Response;

        await RatingsController.create(req, res);

        expect(mocks.findWadByPk).toHaveBeenCalledWith("wad-id");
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
        expect(mocks.findWadByPk).not.toHaveBeenCalled();
        expect(mocks.create).not.toHaveBeenCalled();
    });

    it("returns 404 when the requested WAD does not exist", async () => {
        mocks.findWadByPk.mockResolvedValue(null);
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
        expect(mocks.findWadByPk).toHaveBeenCalledWith("missing-wad-id");
        expect(mocks.create).not.toHaveBeenCalled();
    });
});
