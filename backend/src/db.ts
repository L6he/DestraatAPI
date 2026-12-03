import { Sequelize } from "sequelize";

//modelite pathid
import WadModel from "./models/Wad.ts";
import UserModel from "./models/User.ts";
import CredentialModel from "./models/Credential.ts";
import OwnershipModel from "./models/Ownership.ts";
import CommentModel from "./models/Comment.ts";
import WadCommentsModel from "./models/WadComments.ts";
import CategoryModel from "./models/Category.ts";
import RatingModel from "./models/Rating.ts";

//sequelizei andmebaasi ühendusanddmed
const sequelize = new Sequelize(
    process.env.DB_NAME!,
    process.env.DB_USERNAME!,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOSTNAME!,
        port: Number(process.env.DB_PORT || 3306),
        dialect: "mysql",
        dialectOptions: {
            ssl: {
                minVersion: 'TLSv1.2',
                rejectUnauthorized: true,
            },
        },
    logging: process.env.DB_LOGGING === "false" ? false : console.log,
});

//ühendusmeetod
const connect = async (): Promise<void> => {
    try {
        await sequelize.authenticate();
        console.log("Connection established.");
    }
    catch (error)
    {
        console.log("db connection error", error);
        throw error;
    }
}

const _Wad = WadModel(sequelize); // the rename is still valid, because it's the default export, methinks
const _User = UserModel(sequelize);
const _Ownership = OwnershipModel(sequelize);
const _Comment = CommentModel(sequelize);
const _Credential = CredentialModel(sequelize);
const _WadComments = WadCommentsModel(sequelize);
const _Category = CategoryModel(sequelize);
const _Rating = RatingModel(sequelize);

//andmebaasi instants ja seostused
_User.hasMany(_Ownership, {foreignKey: "UserID"});
_Ownership.belongsTo(_User, {foreignKey: "UserID"});
const db = {
    Sequelize, 
    sequelize,
    comments: _Comment,
    credentials: _Credential,
    ownerships: _Ownership,
    users: _User,
    wads: _Wad,
    wadcomments: _WadComments,
    categories: _Category,
    ratings: _Rating,
}; //compile with npx tsx db.ts

//sünkroonmeetod
const sync = async(): Promise<void> => {
    await sequelize.sync({alter:true})
    console.log("DB is synced")
}

//export
export {db, sync, connect}
