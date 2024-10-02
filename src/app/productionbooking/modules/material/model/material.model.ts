export interface GetAllMaterial {

}

export interface AddMaterial {
    "materialCode": string,
    "materialDescription": string,
    "plantId": string,
    "materialType": number,
    "isActive": boolean
}

export interface UpdateMaterial {
    "materialId": number,
    "materialCode": string,
    "materialDescription": string,
    "plantId": string,
    "materialType": number,
    "isActive": boolean
}

export interface DeleteMaterial {
    "materialId": number
}