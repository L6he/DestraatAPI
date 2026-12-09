import { DataTypes, Model } from "@sequelize/core";
import type { CreationOptional, InferAttributes, InferCreationAttributes, Sequelize } from "@sequelize/core";

export class Rating extends Model<InferAttributes<Rating>, InferCreationAttributes<Rating>> {
    declare RatingValue: number;
    declare UserID: string;
    declare WadID: string;

    declare id: CreationOptional<string>;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
}

export default function initRatingModel(sequelize: Sequelize) {
    Rating.init(
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true
            },
            RatingValue: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            UserID: {
                type: DataTypes.UUID,
                allowNull: false
            },
            WadID: {
                type: DataTypes.UUID,
                allowNull: false
            },
            createdAt: DataTypes.DATE,
            updatedAt: DataTypes.DATE,
        },
        {
            sequelize,
            modelName: "Rating",
        }
    );

    return Rating;
}
