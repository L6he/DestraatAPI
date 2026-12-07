import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";

const mocks = vi.hoisted(() => ({
    findAll: vi.fn(),
    findByPk: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    destroy: vi.fn(),
    gimmePassword: vi.fn(),
}));

vi.mock("../../db.ts", () => ({
    db: {
        users: {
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
        gimmePassword: mocks.gimmePassword,
        getBaseURL: vi.fn(() => "http://localhost:8080")
    }
}));

import UsersController from "../../controllers/UsersController.ts";

describe("UsersController", () => {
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

    describe("create", () => {
        it("Should_Return400_When_MissingRequiredFields", async () => {
            const req = {
                body: {
                    UserName: "testuser"
                }
            } as unknown as Request;

            const res = createMockResponse();

            await UsersController.create(req, res);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.send).toHaveBeenCalledWith(
                expect.objectContaining({ error: expect.any(String) })
            );
        });

        it("Should_Return406_When_PasswordsDoNotMatch", async () => {
            const req = {
                body: {
                    UserName: "testuser",
                    EmailAddress: "test@test.com",
                    Password: "Password123",
                    PasswordConfirmation: "WrongPassword"
                }
            } as unknown as Request;

            const res = createMockResponse();

            await UsersController.create(req, res);

            expect(res.status).toHaveBeenCalledWith(406);
            expect(res.send).toHaveBeenCalledWith(
                expect.objectContaining({ error: "Passwords do not match, please check your info." })
            );
        });

        it("Should_CreateUser_AndReturn201Status", async () => {
            const newId = "0386cf61-3b95-4e2c-b7d8-662b3b9ba338";
            mocks.create.mockResolvedValue({ id: newId });
            mocks.gimmePassword.mockResolvedValue("hashedpassword123");

            const req = {
                protocol: "http",
                get: vi.fn(() => "localhost:8080"),
                body: {
                    UserName: "testuser",
                    EmailAddress: "test@test.com",
                    Password: "Password123",
                    PasswordConfirmation: "Password123"
                }
            } as unknown as Request;

            const res = createMockResponse();

            await UsersController.create(req, res);

            expect(mocks.create).toHaveBeenCalledOnce();
            expect(res.location).toHaveBeenCalledWith(`http://localhost:8080/users/${newId}`);
            expect(res.status).toHaveBeenCalledWith(201);
            expect(res.send).toHaveBeenCalledWith({ "OK": "OK" });
        });
    });

    describe("getAll", () => {
        it("Should_Return403_When_NoUserIDInLocals", async () => {
            const req = {} as Request;
            const res = createMockResponse();
            res.locals = {};

            await UsersController.getAll(req, res);

            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.send).toHaveBeenCalledWith({ error: "Access denied." });
        });

        it("Should_ReturnAllUsers_When_UserIsAdmin", async () => {
            const adminUser = { id: "admin-id", UserStatus: "admin" };
            const allUsers = [
                adminUser,
                { id: "user-2", UserName: "user2", UserStatus: "unverified", EmailAddress: "u2@test.com" }
            ];

            mocks.findByPk.mockResolvedValue(adminUser);
            mocks.findAll.mockResolvedValue(allUsers);

            const req = {} as Request;
            const res = createMockResponse();
            res.locals = { userID: "admin-id" };

            await UsersController.getAll(req, res);

            expect(mocks.findAll).toHaveBeenCalledOnce();
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.send).toHaveBeenCalledWith(
                allUsers.map(({ id, UserName, UserStatus, EmailAddress }) => ({ id, UserName, UserStatus, EmailAddress }))
            );
        });
    });

    describe("getByID", () => {
        it("Should_Return403_When_AccessDenied", async () => {
            const req = { params: { id: "other-id" } } as unknown as Request;
            const res = createMockResponse();
            res.locals = { userID: "my-id" };

            // Esimene findByPk leiab handler'i (küpsise kasutaja), teine leiab getUser kaudu sihtkasutaja
            mocks.findByPk
                .mockResolvedValueOnce({ id: "my-id", UserStatus: "unverified" })
                .mockResolvedValueOnce({ id: "other-id", UserStatus: "unverified" });

            await UsersController.getByID(req, res);

            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.send).toHaveBeenCalledWith({ error: "Access denied." });
        });

        it("Should_ReturnUser_When_UserIsAdmin", async () => {
            const targetUser = { id: "target-id", UserName: "target", UserStatus: "unverified", EmailAddress: "t@test.com" };
            const adminUser = { id: "admin-id", UserStatus: "admin" };

            mocks.findByPk
                .mockResolvedValueOnce(adminUser) 
                .mockResolvedValueOnce(targetUser); 

            const req = { params: { id: "target-id" } } as unknown as Request;
            const res = createMockResponse();
            res.locals = { userID: "admin-id" };

            await UsersController.getByID(req, res);

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.send).toHaveBeenCalledWith(targetUser);
        });
    });

    describe("deleteByID", () => {
        it("Should_Return403_When_NotAdminOnDelete", async () => {
            const req = { params: { id: "target-id" } } as unknown as Request;
            const res = createMockResponse();
            res.locals = { userID: "regular-id" };

            mocks.findByPk.mockResolvedValue({ id: "regular-id", UserStatus: "unverified" });

            await UsersController.deleteByID(req, res);

            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.send).toHaveBeenCalledWith({ error: "Access denied." });
        });

        it("Should_DeleteUser_AndReturn204_When_Admin", async () => {
            const adminUser = { id: "admin-id", UserStatus: "admin" };
            const userToDestroy = {
                id: "target-id",
                destroy: vi.fn().mockResolvedValue(undefined)
            };

            mocks.findByPk
                .mockResolvedValueOnce(adminUser)
                .mockResolvedValueOnce(userToDestroy);

            const req = { params: { id: "target-id" } } as unknown as Request;
            const res = createMockResponse();
            res.locals = { userID: "admin-id" };

            await UsersController.deleteByID(req, res);

            expect(userToDestroy.destroy).toHaveBeenCalledOnce();
            expect(res.status).toHaveBeenCalledWith(204);
            expect(res.send).toHaveBeenCalledWith({ error: "No Content" });
        });
    });
});