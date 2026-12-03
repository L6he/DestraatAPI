
export interface CategorySummary {
    id: string,
    CategoryName: string
}

//getByID
export interface Category {
    id: string,
    CategoryName: string,
    CategoryDescription: string
    // ImageURL: string | null,
}

//create
export interface CategoryInput {
    CategoryName: string,
    CategoryDescription: string
    // ImageURL: string | null,
}