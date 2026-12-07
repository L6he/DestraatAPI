import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";

const mocks = vi.hoisted(() => ({
    findAll: vi.fn(),
    findByPk: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    destroy: vi.fn(),
}));

vi.mock("../../db.ts", () => ({
    db: {
        ownerships: {
            findAll: mocks.findAll,
            findByPk: mocks.findByPk,
            create: mocks.create,
            update: mocks.update,
            destroy: mocks.destroy,
        }
    }
}));

vi.mock("../../controllers/Utilities.ts", () => ({
    default: {
        getBaseURL: vi.fn(() => "http://localhost:8080")
    }
}));

import OwnershipsController from "../../controllers/OwnershipsController.ts";

describe("OwnershipsController", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    const createMockResponse = () => {
        return {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis(),
            sendStatus: vi.fn().mockReturnThis(),
            location: vi.fn().mockReturnThis()
        } as unknown as Response;
    };

    describe("getAll", () => {
        it("Should_ReturnAllOwnerships_With200Status", async () => {
            const mockOwnerships = [
                { id: "1", UserID: "user-1", OwnershipName: "Test 1" },
                { id: "2", UserID: "user-2", OwnershipName: "Test 2" }
            ];
            mocks.findAll.mockResolvedValue(mockOwnerships);

            const req = {} as Request;
            const res = createMockResponse();

            await OwnershipsController.getAll(req, res);

            expect(mocks.findAll).toHaveBeenCalledOnce();
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.send).toHaveBeenCalledWith(
                mockOwnerships.map(({ id, UserID }: any) => ({ id, UserID }))
            );
        });
    });

    describe("getByID", () => {
        it("Should_ReturnOwnershipById_With200Status", async () => {
            const mockOwnership = {
                id: "ownership-id-1",
                OwnershipName: "My Ownership",
                UserID: "user-1"
            };
            mocks.findByPk.mockResolvedValue(mockOwnership);

            const req = {
                params: { id: "ownership-id-1" }
            } as unknown as Request;
            const res = createMockResponse();

            await OwnershipsController.getByID(req, res);

            expect(mocks.findByPk).toHaveBeenCalledWith("ownership-id-1");
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.send).toHaveBeenCalledWith(mockOwnership);
        });
    });

    describe("create", () => {
        it("Should_CreateOwnership_AndReturn201Status", async () => {
            const newId = "0386cf61-3b95-4e2c-b7d8-662b3b9ba338";
            mocks.create.mockResolvedValue({ id: newId });

            const req = {
                protocol: "http",
                get: vi.fn(() => "localhost:8080"),
                body: {
                    OwnershipName: "New Ownership",
                    WadIDs: "wad-123",
                    UserID: "user-1"
                }
            } as unknown as Request;
            const res = createMockResponse();

            await OwnershipsController.create(req, res);

            expect(mocks.create).toHaveBeenCalledOnce();
            expect(res.location).toHaveBeenCalledWith(`http://localhost:8080/ownerships/${newId}`);
            expect(res.sendStatus).toHaveBeenCalledWith(201);
        });
    });

    describe("modifyByID", () => {
        it("Should_ModifyOwnershipById_With201Status", async () => {
            const ownershipId = "ownership-id-1";
            const existingOwnership = {
                id: ownershipId,
                OwnershipName: "Old Name",
                update: vi.fn().mockResolvedValue(true)
            };
            mocks.findByPk.mockResolvedValue(existingOwnership);
            mocks.update.mockResolvedValue([1]);

            const req = {
                protocol: "http",
                get: vi.fn(() => "localhost:8080"),
                params: { id: ownershipId },
                body: {
                    OwnershipName: "Updated Name",
                    WadIDs: "wad-123",
                    UserID: "user-1"
                }
            } as unknown as Request;
            const res = createMockResponse();

            await OwnershipsController.modifyByID(req, res);

            expect(mocks.findByPk).toHaveBeenCalledWith(ownershipId);
            expect(mocks.update).toHaveBeenCalledOnce();
            expect(res.status).toHaveBeenCalledWith(201);
        });
    });

    describe("deleteByID", () => {
        it("Should_DeleteOwnershipById_AndReturn204Status", async () => {
            const ownershipId = "ownership-id-1";
            const ownershipToDestroy = {
                id: ownershipId,
                destroy: vi.fn().mockResolvedValue(undefined)
            };
            mocks.findByPk.mockResolvedValue(ownershipToDestroy);

            const req = {
                params: { id: ownershipId }
            } as unknown as Request;
            const res = createMockResponse();

            await OwnershipsController.deleteByID(req, res);

            expect(mocks.findByPk).toHaveBeenCalledWith(ownershipId);
            expect(ownershipToDestroy.destroy).toHaveBeenCalledOnce();
            expect(res.status).toHaveBeenCalledWith(204);
        });
    });
         describe("unique tests", () => {
        it("Should_Return403_When_UserIDIsMissingOnCreate", async () => {
            const req = {
                body: {
                    OwnershipName: "Test",
                    WadIDs: "wad-1"
                }
            } as unknown as Request;
            const res = createMockResponse();

            await OwnershipsController.create(req, res);

            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.send).toHaveBeenCalledWith({ error: "Unauthorized" });
        });

        it("Should_Return400_When_RequiredFieldsMissingOnCreate", async () => {
            const req = {
                body: {
                    UserID: "user-1"
                }
            } as unknown as Request;
            const res = createMockResponse();

            await OwnershipsController.create(req, res);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.send).toHaveBeenCalledWith({ error: "Missing parameters, please review data." });
        });

        it("Should_Return404_When_OwnershipNotFoundOnGetByID", async () => {
            mocks.findByPk.mockResolvedValue(null);

            const req = {
                params: { id: "non-existent-id" }
            } as unknown as Request;
            const res = createMockResponse();

            await OwnershipsController.getByID(req, res);

            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.send).toHaveBeenCalledWith({ error: "Ownership not found with ID non-existent-id" });
        });
    });
});   
