import { DataTypes, Model, sql } from "@sequelize/core";
//npm install sequelize        //i on shorthand install-iks
import type { InferAttributes, InferCreationAttributes, CreationOptional, Sequelize } from "@sequelize/core";
import type { Json } from "sequelize/lib/utils";

export class Wad extends Model<InferAttributes<Wad>, InferCreationAttributes<Wad>> {
    // Kohustuslikud väljad uue WAD-i loomisel:
    declare WadName: string;
    declare WadDescription: string;
    declare ReleaseDate: Date;
    declare CategoryID: string;

    // Valikulised väljad uue WAD-i loomisel (kuna neil on vaikeväärtus või nad on nullitavad):
    declare id: CreationOptional<string>;
    declare UserID: CreationOptional<string | null>;
    declare ImageURL: CreationOptional<string>;
    declare Downloads: CreationOptional<number>;
    declare Comments: CreationOptional<Json | null>;

    // Süsteemsed väljad, mis tekivad automaatselt
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
}
export default function initWadModel(sequelize: Sequelize) {
    Wad.init(
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: sql.uuidV4, // `DeprecationWarning: Do not use DataTypes.UUIDV1 or DataTypes.UUIDV4. Use sql.uuidV1 or sql.uuidV4 instead.` Oops...
                primaryKey: true
            },
            UserID: {
                type: DataTypes.STRING,
                allowNull: true
            },
            WadName: {
                type: DataTypes.STRING,
                allowNull: false
            },
            WadDescription: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            ReleaseDate: {
                type: DataTypes.DATEONLY,
                allowNull: false
            },
            ImageURL: {
                type: DataTypes.STRING
            },
            Downloads: {
                type: DataTypes.INTEGER
            },
            Comments: {
                type: DataTypes.JSON //list
            },
            CategoryID: {
                type: DataTypes.STRING,
                allowNull: false
            },
            createdAt: DataTypes.DATE,
            updatedAt: DataTypes.DATE,
        },
        {
            sequelize,
            modelName: "Wad",
        }
    );
    
    return Wad;
}