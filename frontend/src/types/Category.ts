
export interface CategorySummary {
    id: string,
    WadName: string
}

//getByID
export interface Category {
    id: string,
    WadName: string,
    WadDescription: string
    // ImageURL: string | null,
}

//create
export interface CategoryInput {
    WadName: string,
    WadDescription: string
    // ImageURL: string | null,
}

// //categoryvalue
// export interface Category {
//     id: string,
//     CategoryName: string,
//     CategoryDescription: string
// }