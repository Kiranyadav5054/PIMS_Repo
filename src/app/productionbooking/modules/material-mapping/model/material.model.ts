export interface GetAllMaterial {

}

export interface AddMaterialMapping {
    "materialCode": string,
    "materialDescription": string,
    "plantId": string,
    "materialType": number,
    "isActive": boolean
}

export interface UpdateMapping {
    "materialId": number,
    "materialCode": string,
    "materialDescription": string,
    "plantId": string,
    "materialType": number,
    "isActive": boolean
}

export interface DeleteMapping {
    "materialId": number
}