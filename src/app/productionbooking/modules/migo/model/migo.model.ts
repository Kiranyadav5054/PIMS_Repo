export interface GetAllMaterial {

}
export interface GetMigo {
    "plant": number,
    "lineId": number,
    "sectionId": number,
    "bookingDate":string,
}
export interface AddMigo {
    "docDate":string,
    "pstngDate":string,
    "headerTxt":string,
    "grGislipno":string,
    // "item":Object,
    "matnr":number,
    "plant": number,
    "stgeLoc":string,
    "moveType":string,
    "entryQnt": number,
    "itemText":string,
    "grRcpt":string,
    "moveMat":string,
    "movePlant":string,
    "moveStloc":string,
    "costcenter":string,
    "glAccount":string,
}

export interface UpdateMapping {
    "migoId":number,
    "entryQnt": number,
    "calculatedQuantity": number,
}

export interface DeleteMapping {
    "migoId": number
}