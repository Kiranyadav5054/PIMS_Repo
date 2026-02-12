import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { MaterialConstant } from '../../../../service/label.constant';
import { createBatchWiseSplitComponent } from 'src/app/core/utility/material.split.utility';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { APIConstant } from 'src/app/core/constants/api.constants';
@Component({
  selector: 'app-component-consumption-details-cement-mill',
  templateUrl: './component-consumption-details.component.html',
  styleUrl: './component-consumption-details.component.scss'
})
export class ComponentConsumptionDetailsComponent implements OnInit, OnDestroy {

  filterColumn: any;

  displayedColumns = [
    // { label: 'Item No', def: 'itemNo' },
    { label: 'Material', def: 'material' },
    { label: 'Storage Location', def: 'storageLocation' },
    { label: 'Batch', def: 'batch' },
    { label: 'UOM', def: 'baseUom' },
    { label: 'Qty', def: 'quantity' },
    { label: 'Moisture %', def: 'moisture' },
    { label: 'Final Qty', def: 'finalQuantity' },
    //{ label: 'BIS Adjusted Qty', def: 'bis_adjusted_qty' },
    { label: 'Proportion', def: 'proportion' },
    { label: 'Qty to be consume', def: 'tobeConsumed' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  advanceBookedQty: any;

  private destroy$ = new Subject<void>();

  mixData: any;


  bomAndMaterialMatch: boolean = false;

  isMixVaildated = true;
  elogData: any;

  moistureData: any;
  backFlush: any;

  materialId: any;
  bisData: any;
  plantId: any;
  finaProductionQuantity: number;
  qtytobebooked: any;
  material_constant_db:any;
  compoenentDetails: any;
  constructor(private communicationService: CommunicationService,
     private httpService: HttpServiceService
  ) {
    
  }

  displayNewList(){
    this.displayedColumns = [
      // { label: 'Item No', def: 'itemNo' },
      { label: 'Material', def: 'material' },
      { label: 'Storage Location', def: 'storageLocation' },
      { label: 'Batch', def: 'batch' },
      { label: 'UOM', def: 'baseUom' },
      { label: 'Qty', def: 'quantity' },
      { label: 'Moisture %', def: 'moisture' },
      { label: 'Actual Final Qty', def: 'finalQuantity' },
      { label: 'Actual Proportion', def: 'proportion' },
      { label: 'BIS Adjusted Qty', def: 'bis_adjusted_qty' },
      { label: 'Revised Final Qty', def: 'calculation_qty' },
      { label: 'Revised Proportion', def: 'received_proportion' },
      { label: 'Qty to be consume', def: 'tobeConsumed' }
    ];
  }
  displayOldList(){
    this.displayedColumns = [
      // { label: 'Item No', def: 'itemNo' },
      { label: 'Material', def: 'material' },
      { label: 'Storage Location', def: 'storageLocation' },
      { label: 'Batch', def: 'batch' },
      { label: 'UOM', def: 'baseUom' },
      { label: 'Qty', def: 'quantity' },
      { label: 'Moisture %', def: 'moisture' },
      { label: 'Final Qty', def: 'finalQuantity' },
      //{ label: 'BIS Adjusted Qty', def: 'bis_adjusted_qty' },
      { label: 'Proportion', def: 'proportion' },
      { label: 'Qty to be consume', def: 'tobeConsumed' }
    ];
  }
 async getBisNormsData(plantId, materialId){
    let payload={
      "plantId":plantId,
      "materialId":materialId
    }
  

     this.httpService.getCallByParams(APIConstant.getBisDataByPlantAndMaterial, payload).subscribe(async res => {
    
          let result = res['result'];
          this.bisData=result
          // calcualtion of BIS norms
        if(this.bisData?.length >0){
          let data =[]

    

          for(let i = 0; i < this.bisData?.length; i++){             
           console.log(this.dataSource)

        
            let additivesData = this.dataSource.find((element) => element.material_id === this.bisData[i].fk_additives_material_id);
            //calculate duplicates(batchwise)
            let duplicateAdditivesData=[]
                  let totalAddInPropotion=0
            for(let p = 0; p < this.dataSource?.length; p++){
              if((this.dataSource[p] && this.dataSource[p].material_id) == (additivesData&& additivesData.material_id)){
                this.dataSource[p].indexValue=p
                duplicateAdditivesData.push( this.dataSource[p])
              }
           }
            
             additivesData=duplicateAdditivesData[duplicateAdditivesData?.length - 1]
             let totalAdditivesPropotion=0
              let totalAdditivesQuantityForBatch=0
                let totalAdditivesFinalQuantityForBatch=0
              duplicateAdditivesData.forEach(item=>{
              totalAdditivesPropotion += item?.proportion
               totalAdditivesQuantityForBatch +=item?.calculation_qty
               totalAdditivesFinalQuantityForBatch +=item?.finalQuantity
              })
            totalAdditivesQuantityForBatch=totalAdditivesFinalQuantityForBatch
           // if(this.bisData[i].min_proportion > additivesData.received_proportion){
               if(this.bisData[i]?.min_proportion > totalAdditivesPropotion){
              let addInData = this.dataSource.find((element) => element.material_id === this.bisData[i].fk_add_material_id);
            
               //calculate duplicates(batchwise)
              let duplicateAddInData=[]
                 for(let k = 0; k < this.dataSource?.length; k++){
                   if( (this.dataSource[k] &&this.dataSource[k]?.material_id) ==  (addInData && addInData?.material_id)){
                      this.dataSource[k].indexValue=k
                       duplicateAddInData.push( this.dataSource[k])
                 }
              }
            
           addInData=duplicateAddInData[duplicateAddInData?.length - 1]
       
              duplicateAddInData.forEach(item=>{
              totalAddInPropotion += item?.proportion
              })

              let totalAdditivesQuantity= parseFloat(additivesData?.calculation_qty)
             // let totalAdditivesQuantity= parseFloat(totalAdditivesQuantityForBatch.toString())
              // let additivesProportion= parseFloat(additivesData.received_proportion)
               let additivesProportion= parseFloat(totalAdditivesPropotion?.toString())
              // let differenceProportion = parseFloat(this.bisData[i].min_proportion) - parseFloat(additivesData.received_proportion)
                let differenceProportion = parseFloat(this.bisData[i]?.min_proportion) - parseFloat(totalAdditivesPropotion?.toString())

              let oneProportion = totalAdditivesQuantityForBatch/ additivesProportion
              let addQuantity= differenceProportion * oneProportion

                let duplicateAdditivesDataB=[]
                    for(let p = 0; p < this.dataSource?.length; p++){
                        if((this.dataSource[p] &&this.dataSource[p].material_id) == (additivesData &&additivesData?.material_id)){
                          this.dataSource[p].indexValue=p
                          duplicateAdditivesDataB.push( this.dataSource[p])
                        }
                    }

                let  indexAdditives=additivesData?.indexValue
               let q2=0;
                let q3=0;
                if(duplicateAdditivesDataB?.length !=1){
                for(let s=0;s<duplicateAdditivesDataB?.length;s++){
                  q2 += parseFloat(duplicateAdditivesDataB[s].received_proportion)
                  if(s==duplicateAdditivesDataB.length- 1){
                    console.log(this.bisData[i])
                    //let q4=q2-parseFloat(duplicateAdditivesDataB[s].received_proportion)
                    console.log(this.bisData[i]?.min_proportion)
                    if(this.bisData[i]?.min_proportion>q2 && parseFloat(duplicateAdditivesDataB[s]?.received_proportion) >q2 ){
                      q3=this.bisData[i]?.min_proportion+q2
                    }else if(this.bisData[i]?.min_proportion>q2){
                       q3=this.bisData[i]?.min_proportion-q2+ parseFloat(duplicateAdditivesDataB[s]?.received_proportion)
                    }
                    else{
                      q3=this.bisData[i]?.min_proportion-q2
                    }
                     
                      if( parseFloat(duplicateAdditivesDataB[s]?.received_proportion) >q3){
                         duplicateAdditivesDataB[s].received_proportion=q3 +  parseFloat(duplicateAdditivesDataB[s].received_proportion)
                      }else{
                          duplicateAdditivesDataB[s].received_proportion=q3
                      }
                        
                  }
              }
            }
            else{
                 this.dataSource[indexAdditives].received_proportion= this.bisData[i]?.min_proportion
            }

              //const indexAdditives = this.dataSource.findIndex(obj => obj.material_id === additivesData.material_id);
               indexAdditives=additivesData?.indexValue
              let qty = this.dataSource[indexAdditives]?.bis_added_qty +addQuantity
              this.dataSource[indexAdditives].bis_added_qty= qty
           //   this.dataSource[indexAdditives].received_proportion= this.bisData[i].min_proportion 
              // this.dataSource[indexAdditives].finalQuantity= totalAdditivesQuantity + addQuantity
              this.dataSource[indexAdditives].calculation_qty= totalAdditivesQuantity + addQuantity
              this.dataSource[indexAdditives].bis_adjusted_qty= '+'+ qty.toFixed(3)
              this.dataSource[indexAdditives].received_finalQuantity= totalAdditivesQuantity + addQuantity
             
               let addInProportion= parseFloat(addInData?.received_proportion) - differenceProportion
           //    let addInProportion= parseFloat(totalAddInPropotion.toString()) - differenceProportion
              let addInQuantity= parseFloat(addInData?.calculation_qty) - addQuantity

              
              
              //const indexAddIn = this.dataSource.findIndex(obj => obj.material_id === addInData.material_id);
             // let qty1 =addQuantity - this.dataSource[indexAddIn].bis_added_qty 
             const indexAddIn=addInData.indexValue
              let qty1=0;
              if(addQuantity > this.dataSource[indexAddIn]?.bis_added_qty ){
                 qty1 = addQuantity - this.dataSource[indexAddIn].bis_added_qty 
               }
               else{
                qty1 = this.dataSource[indexAddIn].bis_added_qty - addQuantity 
               }
              this.dataSource[indexAddIn].bis_added_qty= qty1
              this.dataSource[indexAddIn].received_proportion= addInProportion
              //this.dataSource[indexAddIn].finalQuantity= addInQuantity
              this.dataSource[indexAddIn].calculation_qty= addInQuantity
              this.dataSource[indexAddIn].bis_adjusted_qty= '-' + qty1.toFixed(3)
              this.dataSource[indexAddIn].received_finalQuantity= addInQuantity

              data.push({"material": this.dataSource[indexAdditives].material,"finalQuantity":this.dataSource[indexAdditives].finalQuantity})
              data.push({"material": this.dataSource[indexAddIn].material,"finalQuantity":this.dataSource[indexAddIn].finalQuantity})

             }

             else if(this.bisData[i]?.max_proportion < totalAdditivesPropotion){
              let addInData = this.dataSource.find((element) => element.material_id === this.bisData[i].fk_add_material_id);
              let duplicateAddInData=[]
               for(let k = 0; k < this.dataSource?.length; k++){
                 if(( this.dataSource[k] &&this.dataSource[k].material_id) == (addInData && addInData.material_id)){
                    this.dataSource[k].indexValue=k
                     duplicateAddInData.push( this.dataSource[k])
               }
            }
              if(addInData){
              addInData=duplicateAddInData[duplicateAddInData.length - 1]
             let totalAdditivesQuantity= parseFloat(additivesData?.calculation_qty)
              let additivesProportion= parseFloat(totalAdditivesPropotion?.toString())
              let differenceProportion =  parseFloat(totalAdditivesPropotion?.toString()) - parseFloat(this.bisData[i].max_proportion)
              let oneProportion = totalAdditivesQuantityForBatch/ additivesProportion
              let addQuantity= (differenceProportion * oneProportion)
              const indexAdditives=additivesData?.indexValue
           
              let qty = addQuantity - this.dataSource[indexAdditives]?.bis_added_qty 
               const result1 = Math.round(totalAdditivesQuantity * 10) / 10;
               totalAdditivesQuantity=result1
               const result = Math.round(addQuantity * 10) / 10;
                addQuantity=result
              this.dataSource[indexAdditives].bis_added_qty= qty
              this.dataSource[indexAdditives].received_proportion= this.bisData[i]?.max_proportion
              this.dataSource[indexAdditives].calculation_qty= totalAdditivesQuantity - addQuantity
              this.dataSource[indexAdditives].bis_adjusted_qty=  '-'+qty.toFixed(3)
              this.dataSource[indexAdditives].received_finalQuantity= totalAdditivesQuantity - addQuantity
              let addInProportion= parseFloat(totalAddInPropotion.toString()) + differenceProportion
              let addInQuantity= parseFloat(addInData.calculation_qty) + addQuantity

               console.log(this.dataSource)
            let duplicateAdditivesDataB=[]
                    for(let p = 0; p < this.dataSource?.length; p++){
                        if((this.dataSource[p] && this.dataSource[p].material_id )== (additivesData && additivesData.material_id)){
                          this.dataSource[p].indexValue=p
                          duplicateAdditivesDataB.push( this.dataSource[p])
                        }
                    }
                  
                let indexAddIn=addInData.indexValue    
                let q2=0;
                let q3=0;
                let deleteIndex=[]
                let deleteIndexFlag=false
               if(duplicateAdditivesDataB.length !=1){
                for(let s=0;s<duplicateAdditivesDataB?.length;s++){
                  q2 += parseFloat(duplicateAdditivesDataB[s].received_proportion)
                  if(s==duplicateAdditivesDataB.length- 1){
                    console.log(this.bisData[i])
                    
                      let q4=q2-parseFloat(duplicateAdditivesDataB[s].received_proportion)
                      q3=this.bisData[i].max_proportion-q4
                      duplicateAdditivesDataB[s].received_proportion=q3
                     
                      //check the propotion in negative
                      if(( q3.toString()).includes("-")){
                        const batchIndex=s-1
                        let originalBatch;
                        let duplicateAdditivesDataBProp=0;
                        let rrBatchPro=0;
                        let dataFlag=false;
                        for(let sm=0;sm<duplicateAdditivesDataB?.length;sm++){
                              duplicateAdditivesDataBProp += parseFloat(duplicateAdditivesDataB[sm].received_proportion)
                              rrBatchPro=duplicateAdditivesDataBProp
                         // if(parseFloat(duplicateAdditivesDataB[sm].received_proportion) >this.bisData[i].max_proportion){
                          if(duplicateAdditivesDataBProp >this.bisData[i]?.max_proportion){
                           originalBatch =duplicateAdditivesDataB[sm];
                         //   let pro= parseFloat( duplicateAdditivesDataB[sm].received_proportion )+ 0.492
                           let pro= duplicateAdditivesDataBProp + 0.492
                            duplicateAdditivesDataB[sm].received_proportion=pro
                           for(let sm1=0;sm1<duplicateAdditivesDataB?.length;sm1++){
                            if(duplicateAdditivesDataB[sm1].indexValue >  originalBatch.indexValue ){
                              deleteIndex.push(duplicateAdditivesDataB[sm1]?.indexValue)
                              deleteIndexFlag=true
                               let bisAdjQty=duplicateAdditivesDataB[sm1]?.bis_adjusted_qty
                              let revisedFinalqty=duplicateAdditivesDataB[sm1]?.calculation_qty
                              let revisedProp=duplicateAdditivesDataB[sm1]?.received_proportion
                              let qtyToBeconsume=duplicateAdditivesDataB[sm1]?.tobeConsumed

                              if((bisAdjQty.toString()).includes("-"))
                                {
                                  bisAdjQty = bisAdjQty.slice(1)
                                }
                                if((revisedFinalqty.toString()).includes("-"))
                                {
                                  revisedFinalqty = (revisedFinalqty.toString()).slice(1)
                                }
                                if((revisedProp.toString()).includes("-"))
                                {
                                  revisedProp = (revisedProp.toString()).slice(1)
                                }
                                if((qtyToBeconsume.toString()).includes("-"))
                                {
                                  qtyToBeconsume = (qtyToBeconsume.toString()).slice(1)
                                }
                                //originalBatch.indexValue == duplicateAdditivesDataB[0].indexValue
                              if( originalBatch.received_proportion> this.bisData[i].max_proportion && originalBatch.indexValue == duplicateAdditivesDataB[0].indexValue ){
                               dataFlag=true
                                duplicateAdditivesDataB[sm].bis_adjusted_qty = '-'+qty.toFixed(3)
                                duplicateAdditivesDataB[sm].calculation_qty = totalAdditivesQuantityForBatch - (oneProportion *differenceProportion)
                                duplicateAdditivesDataB[sm].received_proportion = this.bisData[i]?.max_proportion
                                duplicateAdditivesDataB[sm].tobeConsumed = totalAdditivesQuantityForBatch - (oneProportion *differenceProportion)
                             }else{
                              if(dataFlag==false){
                             
                                const rrPro= rrBatchPro- this.bisData[i]?.max_proportion 
                                if(rrBatchPro > this.bisData[i].max_proportion ){
                                   duplicateAdditivesDataB[sm].bis_adjusted_qty -= bisAdjQty
                                duplicateAdditivesDataB[sm].calculation_qty -= revisedFinalqty
                                duplicateAdditivesDataB[sm].received_proportion = rrPro
                                duplicateAdditivesDataB[sm].tobeConsumed -= qtyToBeconsume
                                
                                }else{
                                 console.log("hi")
                                }
                               
                              }
                             }
                              console.log( duplicateAdditivesDataB[sm])
                              console.log(this.dataSource)
                            }
                            console.log( duplicateAdditivesDataB)
                              console.log(this.dataSource)
                           }
                           console.log("break")
                           break;
                          }
                        }
                      }
                  

                  }
                  }
              }
             


              let qty1=0;
              if(addQuantity >this.dataSource[indexAddIn].bis_added_qty ){
                 qty1 = addQuantity - this.dataSource[indexAddIn]?.bis_added_qty 
               }
               else{
                qty1 = this.dataSource[indexAddIn]?.bis_added_qty - addQuantity 
               }
             
               this.dataSource[indexAddIn].bis_added_qty= qty1
              this.dataSource[indexAddIn].received_proportion= parseFloat(this.dataSource[indexAddIn]?.received_proportion) + addInProportion 
              this.dataSource[indexAddIn].calculation_qty= addInQuantity
              this.dataSource[indexAddIn].bis_adjusted_qty= '+'+qty1.toFixed(3)
              this.dataSource[indexAddIn].received_finalQuantity= addInQuantity
           
               //checking BIS applied
            if(deleteIndexFlag){
              console.log(  this.dataSource)
                for(let d=0;d<deleteIndex?.length;d++){
                  let ind=deleteIndex[d]-d
                this.dataSource.splice(ind, 1);
                }
                console.log(  this.dataSource)
              // indexAddIn=addInData.indexValue-deleteIndex.length
                console.log( "hi")
            }                 
              // data.push({"material": this.dataSource[indexAdditives].material,"finalQuantity":this.dataSource[indexAdditives].finalQuantity})
              // data.push({"material": this.dataSource[indexAddIn].material,"finalQuantity":this.dataSource[indexAddIn].finalQuantity})

            }
           }
          }

           //Calculate consume qty
        await this.dataSource.map(item => {
          item['tobeConsumed'] = this.qtytobebooked == this.finaProductionQuantity ? (item?.calculation_qty) :
          this.qtytobebooked >= 0 ? Number((((item['received_proportion'] * this.qtytobebooked) / 100).toFixed(3))) : 0;
        });


       
          this.displayNewList();
          //send to material weighing details
        //  this.communicationService.sendElogData(data);
        }
        else{
          this.displayOldList();
        }
    
        }, err => {
          console.log("Error", err);
    
        })
  }

  

  async ngOnInit() {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async (bookingDetails: any) => {
        this.plantId=bookingDetails['plantId'];
       // this.materialId=bookingDetails['materialId'];
        // await this.getBisNormsData(bookingDetails['plantId'], bookingDetails['materialId'])
        const componentDatawithStorageLocation = bookingDetails['componentDetails'];
        const storageLocationData = bookingDetails?.['sap_storage_location']?.['mstock'];
        this.advanceBookedQty = bookingDetails?.advancedBookQty;
        this.elogData = bookingDetails['eLog'];
        this.backFlush = bookingDetails?.['advancedBookFlush'];
        this.materialId = bookingDetails?.['materialId'];
        this.mixData = bookingDetails?.['mixData'];
        this.material_constant_db = bookingDetails['material_formula_constant']?.['material'];

        this.moistureData = bookingDetails?.['moisture'];
        //!This Function bind the existing Storage Location in SAP Array();
        componentDatawithStorageLocation.map(item => {

          let component_storage_location = item['component_storage_location']?.['mstock'];

          item['storageLocation'] = [...component_storage_location];
          item['selectedStorage'] = component_storage_location?.[0];
          item['batch'] = component_storage_location?.[0]?.charg;
        });
        //!This Function bind the existing Storage Location in SAP Array();


        //!Add Data in Table
        this.dataSource = componentDatawithStorageLocation;
         this.compoenentDetails= this.dataSource
        //!Add Data in Table


          //  //for demo
          //  let arr=this.dataSource
          //  const arr1=this.dataSource
          //  for(let k=0;k<arr1?.length; k++){
          //    arr.push(arr1[k])
          //    if(arr.length ==25)
          //      break
          //  }
          //  this.dataSource=arr
           
        //!Calculate the Power 
        let powerComponent = bookingDetails['powerComponent'];
        let powerQuantity = powerComponent.reduce((acc, curr, index) => {
          return acc + (curr?.quantity ?? 0)
        }, 0)

        const finalPower = powerQuantity;

        let getIndex = this.dataSource.findIndex(element => element.material == this.material_constant_db[MaterialConstant.POWER_COMMON]);

        this.dataSource[getIndex]['quantity'] = Number(powerQuantity.toFixed(3));
        this.dataSource[getIndex]['finalQuantity'] = Number(finalPower.toFixed(3));

        //!Calculate the Power  END
      });

    this.communicationService.sendToComponentTableFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async (feederData: any) => {

        console.log("Feeder Data", feederData);
        const feeder = feederData;
        const componentMix = await this.checkMaterialWeigingDataHaveMix(feeder);
        //! Add all the Material Quantity and Final quanity reveived from the Elog Component



        // await this.dataSource.map(async componentData => {
        //   const material = componentData['material']
        //   const feederValue = feederData[componentData?.material];
        //   const moisture = componentData['moisture']

        //   if (feederValue) {
        //     componentData['quantity'] = Number(feederValue.toFixed(3));
        //     componentData['finalQuantity'] = Number(feederValue.toFixed(3));
        //     // componentData['finalQuantity'] = feederValue * (1 - (moisture / 100));
        //   }

        //   // For Mega Mix Calculation
        //   if (Object.keys(componentMix).length != 0) {
        //     if (componentMix.hasOwnProperty(material)) {
        //       componentData['quantity'] = Number(componentMix[material].toFixed(3));
        //       componentData['finalQuantity'] = Number(componentMix[material].toFixed(3));
        //     }
        //   }

        //   if (material == this.material_constant_db[MaterialConstant.CLINKER]) {

        //     await this.calculationClinker(feederData, componentMix);
        //     // componentData['finalQuantity'] = componentData['quantity'] * (1 - (moisture / 100));
        //     componentData['finalQuantity'] = Number(componentData['quantity'].toFixed(3));
        //     console.log("componentData['finalQuantity']", Number(componentData['finalQuantity'].toFixed(3)));
        //     console.timeLog
        //   }
        // });


        for (let i = 0; i < this.dataSource.length; i++) {
          const componentData = this.dataSource[i];
          const material = componentData['material']
          const feederValue = feederData[componentData?.material];
          const moisture = componentData['moisture'];

          if (feederValue) {
            this.dataSource[i]['quantity'] = Number(feederValue.toFixed(3));
            this.dataSource[i]['finalQuantity'] = Number(feederValue.toFixed(3));
          }

          // For Mega Mix Calculation
          if (Object.keys(componentMix).length != 0) {
            if (componentMix.hasOwnProperty(material)) {
              this.dataSource[i]['quantity'] = Number(componentMix[material].toFixed(3));
              this.dataSource[i]['finalQuantity'] = Number(componentMix[material].toFixed(3));
            }
          }

          if (material == this.material_constant_db[MaterialConstant.CLINKER]) {

            await this.calculationClinker(feederData, componentMix);
            this.dataSource[i]['finalQuantity'] = Number(componentData['quantity'].toFixed(3));
          }
        }

        console.log("New Test", this.dataSource);


        // await this.createBatchWiseSplitComponent(this.dataSource);

        await createBatchWiseSplitComponent(this.dataSource).then(data=>
        {
          this.dataSource = data;
        },err=>{
          console.log("Error in Split Logic", err);
        });

        console.log("Split", this.dataSource);
  //REMOVE DUPLICATES FROM BOM
          const uniqueArray = this.dataSource.filter((item, index, self) =>
              index === self.findIndex((t) => t.material   === item.material && t.finalQuantity   === item.finalQuantity &&t.tobeConsumed   === item.tobeConsumed ));
          this.dataSource =uniqueArray
          console.log(this.dataSource)

        let componentSum = this.materialSum(this.dataSource);
        let componentSumWet = this.materialSumWet(this.dataSource);

        console.log("componentSumWet", componentSumWet);


        let finaProductionQuantity = this.roundDownToThreeDecimals(await this.sumObject(componentSum));
        let finaProductionQuantitywet = this.roundDownToThreeDecimals(await this.sumObject(componentSumWet));

        console.log("finaProductionQuantitywet", finaProductionQuantitywet);


        let quantityToBeBooked = finaProductionQuantity - (this.advanceBookedQty ?? 0);

        let qtytobebooked = this.roundDownToThreeDecimals(await this.calculateBackFlush(quantityToBeBooked));
        console.log("quantityToBeBooked", quantityToBeBooked);
        console.log("finaProductionQuantity", finaProductionQuantity);
        console.log("advanceBookedQty", this.advanceBookedQty);
        console.log("finaProductionQuantity - (this.advanceBookedQty ?? 0);", finaProductionQuantity - (this.advanceBookedQty ?? 0));
        
        //setting dynamic data
        this.finaProductionQuantity = finaProductionQuantity
        this.qtytobebooked = qtytobebooked
        //Calculate Proportion
        
       console.log(this.dataSource)
        await this.dataSource.map(item => {
          item['bis_adjusted_qty']= 0;
          item['calculation_qty']= item?.finalQuantity;
          item['bis_added_qty'] =0
         // item['bis_added_qty'] =item?.finalQuantity
          const step1 = (item?.finalQuantity / finaProductionQuantity) * 100;
          const step2 = this.roundDownToThreeDecimals(step1);
          item['proportion'] = step2;
          // item['proportion'] = ((item?.finalQuantity / finaProductionQuantity) * 100).toFixed(3);
          item['received_proportion']  = ((item?.finalQuantity / finaProductionQuantity) * 100).toFixed(3);

          item['tobeConsumed'] = Number(qtytobebooked.toFixed(3)) == Number(finaProductionQuantity.toFixed(3)) ? (item?.finalQuantity) :
            qtytobebooked >= 0 ? this.roundDownToThreeDecimals((item['proportion'] * qtytobebooked) / 100) : 0;

        });

          console.log(this.dataSource)
        // For double row of power 
          let quantity=0
          let count=0
        await this.dataSource.map(item=>{
        
          if(item.material=="SFG-POWER-COMMON"){
            count ++;
            quantity += item.tobeConsumed
          }
        
        })
        //count=0
         this.compoenentDetails= this.dataSource
          if(count > 1){
            this.compoenentDetails.map(item=>{
              if(item.material=="SFG-POWER-COMMON"){
                item['tobeConsumed']=quantity
                 item['quantity']=quantity
                item['doubleRowflag']=true
                
              }
            })

              //  for(let s=0;s<this.compoenentDetails?.length;s++){
              //    if(this.compoenentDetails[s].material=="SFG-POWER-COMMON"){
              //     console.log(this.compoenentDetails[s].selectedStorage.clabs)
              //       console.log(this.compoenentDetails[s].quantity)
              //      if( this.compoenentDetails[s].selectedStorage.clabs  >= this.compoenentDetails[s].quantity){
                   
              //        this.compoenentDetails[s]['tobeConsumed']=quantity
              //        this.compoenentDetails[s]['quantity']=quantity
              //        this.compoenentDetails[s]['doubleRowflag']=true
              //     }else{
              //        console.log(s)
              //       this.compoenentDetails.splice(s, 1)
              //       console.log(this.compoenentDetails)
              //     }
              
                
              //     }
              //  }

          }
        
        console.log(  this.compoenentDetails)
       
      if(count > 1){
          this.dataSource=this.compoenentDetails
           console.log(this.dataSource)
         await createBatchWiseSplitComponent(this.dataSource).then(data=>
        {
          this.dataSource = data;
        },err=>{
          console.log("Error in Split Logic", err);
        });

        console.log("Split", this.dataSource);
   
          //REMOVE DUPLICATES FROM BOM
          const uniqueArray = this.dataSource.filter((item, index, self) =>
              index === self.findIndex((t) => t.material   === item.material && t.finalQuantity   === item.finalQuantity &&t.tobeConsumed   === item.tobeConsumed ));
          this.dataSource =uniqueArray
          console.log(this.dataSource)

        componentSum = this.materialSum(this.dataSource);
        componentSumWet = this.materialSumWet(this.dataSource);

         finaProductionQuantity = this.roundDownToThreeDecimals(await this.sumObject(componentSum));
         finaProductionQuantitywet = this.roundDownToThreeDecimals(await this.sumObject(componentSumWet));

         quantityToBeBooked = finaProductionQuantity - (this.advanceBookedQty ?? 0);

         qtytobebooked = this.roundDownToThreeDecimals(await this.calculateBackFlush(quantityToBeBooked));
       
        //Calculate Proportion
        await this.dataSource.map(item => {

          const step1 = (item?.finalQuantity / finaProductionQuantity) * 100;
          const step2 = this.roundDownToThreeDecimals(step1);
          item['proportion'] = step2;
          // item['proportion'] = ((item?.finalQuantity / finaProductionQuantity) * 100).toFixed(3);

          item['tobeConsumed'] = Number(qtytobebooked.toFixed(3)) == Number(finaProductionQuantity.toFixed(3)) ? (item?.finalQuantity) :
            qtytobebooked >= 0 ? this.roundDownToThreeDecimals((item['proportion'] * qtytobebooked) / 100) : 0;

            });

          }
        
          let  qtyToBeConsumeC=0
          let index=0
              for(let s=0;s<this.dataSource?.length;s++){
              if(this.dataSource[s].material=="SFG-POWER-COMMON"){
               
                qtyToBeConsumeC +=this.dataSource[s].tobeConsumed
              }
            }
            
             for(let m=0;m<this.dataSource?.length;m++){
               if(this.dataSource[m].material=="SFG-POWER-COMMON"){
                if( this.dataSource[m].selectedStorage.clabs  >= qtyToBeConsumeC){
                   index=m
                   this.dataSource[m]['tobeConsumed']=qtyToBeConsumeC
                   break;
                }
               }
             }
             let arr=[]
               for(let m=0;m<this.dataSource?.length;m++){
                  if(this.dataSource[m].material=="SFG-POWER-COMMON"){
                    if(index !=m){
                      arr.push(m)
                    }
                  }
               }

               console.log(this.dataSource)
                 for(let l=0;l<arr?.length;l++){
                  this.dataSource.splice(arr[l], 1)
                 }
                console.log(this.dataSource)
//!Adjsut Qty If sum of QtyBooked and QtyConsume is not same.
        if (qtytobebooked > 0) {
          this.dataSource = await this.adjustQuantities(qtytobebooked, this.dataSource);
        }

        console.log(this.dataSource)

        await this.getBisNormsData(this.plantId, this.materialId)
        const finalQuanity = {
          dry: finaProductionQuantity,
          wet: finaProductionQuantitywet,
          powerCommon: componentSum?.[this.material_constant_db[MaterialConstant.POWER_COMMON]]
        }

        console.log("finalQuanityfinalQuanity,finalQuanity", finalQuanity);

        //!This function check all the Material Present in BOM available in Component and Mix.
        await this.checkWeighingDataPresentInComponent({ feeder: feeder, mix: componentMix });

        this.communicationService.sendProductionQuantity(finalQuanity);




      });
  }

  async adjustQuantities(qtyToBeConsume: number, dataSet) {
    // Filter out items where material is "power" or "fineCoal"
    const filteredQtyToBeConsume = dataSet.filter((item) => {
      const materialCode = item.material;
      const hasAIDInResourceName = this.hasAIDInResourceName(materialCode, dataSet);
      if (!hasAIDInResourceName && materialCode !== this.material_constant_db[MaterialConstant.FINECOAL] && materialCode !== this.material_constant_db[MaterialConstant.POWER_COMMON]) {
        return item;
      }
      else {
        // console.log("Material Not Consider" , materialCode);

      }
    });

    // Calculate the total quantity for filtered items
    const totalQty = this.roundDownToThreeDecimals(await filteredQtyToBeConsume.reduce((sum, item) => sum + item.tobeConsumed, 0));

    // Find the index of the object with the maximum `qty` among filtered items
    const maxIndex = dataSet.findIndex(
      (item) => {
        const materialCode = item.material;
        const hasAIDInResourceName = this.hasAIDInResourceName(materialCode, dataSet);
        if (!hasAIDInResourceName && materialCode !== this.material_constant_db[MaterialConstant.FINECOAL] && materialCode !== this.material_constant_db[MaterialConstant.POWER_COMMON]) {
          return item.tobeConsumed === Math.max(...filteredQtyToBeConsume.map(obj => obj.tobeConsumed))
        }
        else {
          // console.log("Material Not Consider" , materialCode);
        }
      }
    );

    // Calculate the difference
    const difference = this.roundDownToThreeDecimals(qtyToBeConsume - totalQty);

    console.log("adjust Material difference", qtyToBeConsume, "totalQty", totalQty, "maxIndex", maxIndex);


    // Adjust the `qty` of the object with the maximum value
    if (maxIndex !== -1) {
      dataSet[maxIndex].tobeConsumed += difference;
      console.log("Material adjust is", dataSet[maxIndex]['material'], "qty Adjsuted", difference);

    }

    return dataSet;
  }

  roundDownToThreeDecimals(num) {
    const factor = Math.pow(10, 3);
    return Math.round((num) * factor) / factor;
  }

  async calculateBackFlush(qtyTobebooked) {
    console.log("this.backFlush?.length", this.backFlush?.length);

    let finalqty = 0;
    for (let i = 0; i < this.backFlush?.length; i++) {
      let backFlush = this.backFlush?.[i];
      if (backFlush) {
        if (backFlush?.from_material_id == this.materialId) {
          // return qtyTobebooked - (this.backFlush?.flushing_qty ?? 0);
          // finalqty += qtyTobebooked + (backFlush?.flushing_qty ?? 0);
          qtyTobebooked += (backFlush?.flushing_qty ?? 0);
        }

        if (backFlush?.to_material_id == this.materialId) {
          // return qtyTobebooked + (this.backFlush?.flushing_qty ?? 0)
          // finalqty += qtyTobebooked - (backFlush?.flushing_qty ?? 0)
          qtyTobebooked -= (backFlush?.flushing_qty ?? 0)
        }
      }
      // else {
      //   return qtyTobebooked;
      // }
    }

    return qtyTobebooked;

  }

  async checkWeighingDataPresentInComponent(data) {
    const feeder = data?.feeder;
    const mix = data?.mix;

    let componentPresent = {};

    console.log("Bom Mix", mix);

    for (let feederMaterial of Object.keys(feeder)) {
      if (feederMaterial != this.material_constant_db[MaterialConstant.CRUSHEDLIMESTONE] && feederMaterial != this.material_constant_db[MaterialConstant.RAWMEAL] && !feederMaterial.includes('MIX') && !feederMaterial.includes('Mix')) {
        const checkMaterial = this.dataSource?.some(item => item.material === feederMaterial);

        if (Object.keys(mix).length != 0) {
          if (mix[feederMaterial]) {
            feeder[feederMaterial] = (mix[feederMaterial]);
          }
        }
        componentPresent[feederMaterial] = feeder[feederMaterial] <= 1 ? true : checkMaterial;

        console.log("BOM", feederMaterial, feeder[feederMaterial]);
        console.log(`Material Status ${feederMaterial}`, checkMaterial, feeder[feederMaterial]);
      }
    }

    const values = await Object.values(componentPresent);

    this.bomAndMaterialMatch = values.length > 0 && values.every(value => value === true);

    console.log("Final BOM Status", componentPresent);
    console.log("Can we send to SAP", await Object.values(componentPresent).every(value => value === true));


  }

  async checkMaterialWeigingDataHaveMix(feederData) {
    const mixData = this.mixData;


    let mixProptionTotal = await this.checkProportion(mixData);
    const componentMix = mixData?.reduce((acc, curr) => {
      if (feederData.hasOwnProperty(curr.mix_name)) {
        const calculation = Number(((feederData[curr.mix_name] * curr.proportion) / 100).toFixed(3));
        if (acc[curr.material_code]) {
          acc[curr.material_code] += calculation;
        }
        else {
          acc[curr.material_code] = calculation + (feederData[curr.material_code] ?? 0);
          this.isMixVaildated = mixProptionTotal[curr.mix_name] == 100; //!This Validate Mix Should Be 100 %
        }
      }

      return acc;
    }, {});
    console.log("componentMix", componentMix);
    console.log("Mix Validate", this.isMixVaildated);

    return componentMix;

  }

  async checkProportion(mixData) {
    const total = mixData
      .reduce((acc, item) => {
        acc[item.mix_name] = (acc[item.mix_name] || 0) + item.proportion;
        return acc;
      }, {});;

    console.log('Mix total', total);
    return total;

  }


  materialSum(feedingData) {
    const materialFeederSumation = feedingData.reduce((acc, curr) => {
      const materialCode = curr.material;
      const hasAIDInResourceName = this.hasAIDInResourceName(materialCode, feedingData);
      if (!hasAIDInResourceName) {
        console.log("I am not having AID as resource", curr.material);
        if (acc[curr.material]) {
          acc[curr.material] += curr.finalQuantity;
        }
        else {
          acc[curr.material] = curr.finalQuantity;
        }
      }
      else {
        console.log("I am Having AID as resource", curr.material);
      }


      return acc;
    }, {});

    return materialFeederSumation;
  }


  materialSumWet(feedingData) {
    const materialFeederSumation = feedingData.reduce((acc, curr) => {
      const materialCode = curr.material;
      const hasAIDInResourceName = this.hasAIDInResourceName(materialCode, feedingData);
      if (!hasAIDInResourceName) {
        if (acc[curr.material]) {
          acc[curr.material] += curr.quantity;
        }
        else {
          acc[curr.material] = curr.quantity;
        }
      }
      else {
        console.log("hasAIDInResourceName I am Having AID as resource", curr.material);
      }

      return acc;

    }, {});

    return materialFeederSumation;
  }

  hasAIDInResourceName(materialCode: string, feedingData): boolean {
    const material = this.elogData.find(m => m.materialCode === materialCode);
    const mixData = this.mixData;
    // console.log("hasAIDInResourceName mixData", mixData, "feedingData", this.elogData);

    const aid = 'AID';
    const fbc = 'FBC';
    if (material?.resourceName.toLowerCase().includes(aid.toLowerCase()) || material?.resourceName.toLowerCase().includes(fbc.toLowerCase())) {
      return true;
    }
    else {
      let materialwithAIXDMix = Array();
      const componentMix = mixData?.reduce((acc, curr) => {
        const mix = this.elogData.find(m => m.materialCode === curr.mix_name);
        const aid = 'AID';
        const fbc = 'FBC';
        if (mix) {
          if (mix?.resourceName.toLowerCase().includes(aid.toLowerCase()) || mix?.resourceName.toLowerCase().includes(fbc.toLowerCase())) {
            // console.log("hasAIDInResourceName mix", mix, curr.mix_name);
            materialwithAIXDMix.push(curr.material_code)
            console.log("hasAIDInResourceName curr.material_code == materialCode", curr.material_code, materialCode);

            // return true;
          }
        }
        return acc;
      }, {});

      console.log("hasAIDInResourceName materialwithAIXDMix", materialwithAIXDMix);

      if (materialwithAIXDMix.includes(materialCode)) {
        return true;
      }
      else {
        return false;
      }
      // return false;
    }
  }

  async sumObject(data) {

    console.log("sumObject", data);

    let summation = 0;
    Object?.keys(data)?.reduce((acc, curr) => {
      // if (curr !== 'FINECOAL' && curr !== 'POWER-COMMON' && !curr.includes('AID') && !curr.includes('FBC')) {
      if (curr !== this.material_constant_db[MaterialConstant.FINECOAL] && curr !== this.material_constant_db[MaterialConstant.POWER_COMMON]) {
        summation += data[curr];
      }
      return 0;
    }, 0);

    return summation;
  }

  async calculationClinker(feederData, mix) {

    console.log("this.isMaterialCodeAvailable('CRUSHEDLIMESTONE')", this.isMaterialCodeAvailable('CRUSHEDLIMESTONE'));

    const getCrushedLineStoneData = this.moistureData.find(item => item.material_code === this.material_constant_db[MaterialConstant.CRUSHEDLIMESTONE]);

    const moisture = getCrushedLineStoneData?.moisture ?? 0;
    const limeStoneConstant = this.material_constant_db[MaterialConstant.CRUSHEDLIMESTONE];
    const crushedLimeStone = feederData?.[limeStoneConstant] ? feederData?.[limeStoneConstant] * (1 - (moisture / 100)) : 0;

    let clinker = 0;
    let availableClinkerCode = Object.keys(mix).find(key => key.includes(this.material_constant_db[MaterialConstant.CLINKER]));

    if (mix.hasOwnProperty(availableClinkerCode)) {

      clinker = mix?.[availableClinkerCode];
    }
    else {
      clinker = feederData?.[this.material_constant_db[MaterialConstant.CLINKER]];

    }


    console.log("crushedLimeStone without moisture", feederData?.[limeStoneConstant],
      "crushedLimeStone with moisture", crushedLimeStone,
      "moisture", moisture, "getCrushedLineStoneData", getCrushedLineStoneData, "moistureData", this.moistureData);


    if (this.isMaterialCodeAvailable(limeStoneConstant) && this.isMaterialCodeAvailable(this.material_constant_db[MaterialConstant.RAWMEAL])) {

    }
    else if (!this.isMaterialCodeAvailable(limeStoneConstant) && !this.isMaterialCodeAvailable(this.material_constant_db[MaterialConstant.RAWMEAL])) {
      const qty = (clinker ?? 0) + (crushedLimeStone ?? 0) + (feederData?.MEGAMIX ?? 0) + (feederData?.[this.material_constant_db[MaterialConstant.RAWMEAL]] ?? 0);
      const toBeFixed = Number(qty.toFixed(3))
      console.log("qty", qty);
      console.log("clinker", clinker);
      console.log("availableClinkerCode", availableClinkerCode);
      console.log("qty feederData", feederData, "feederData?.CRUSHEDLIMESTONE", crushedLimeStone ?? 0);

      await this.updateQuantity('CLINKER', toBeFixed);
    }
    else {
      if (!this.isMaterialCodeAvailable(limeStoneConstant)) {

        const qty = clinker ?? 0 + crushedLimeStone ?? 0 + feederData?.MEGAMIX ?? 0;
        const toBeFixed = Number(qty.toFixed(3))
        await this.updateQuantity('CLINKER', toBeFixed);
      }

      if (!this.isMaterialCodeAvailable(this.material_constant_db[MaterialConstant.RAWMEAL])) {
        const qty = clinker ?? 0 + crushedLimeStone ?? 0 + feederData?.MEGAMIX ?? 0 + feederData?.[this.material_constant_db[MaterialConstant.RAWMEAL]] ?? 0;
        const toBeFixed = Number(qty.toFixed(3))
        await this.updateQuantity('CLINKER', toBeFixed);
      }
    }


  }

  isMaterialCodeAvailable(value) {
    return this.dataSource?.some(item => item.material === value);
  }

  async updateQuantity(materialCode, newQty) {
    // this.dataSource.forEach(item => {

    //   if (item.material.includes(materialCode)) {
    //     item.quantity = newQty;
    //   }
    //   // if (item.material === materialCode) {
    //   //   item.quantity = newQty;
    //   // }
    // });

    for (let i = 0; i < this.dataSource.length; i++) {
      console.log("this.dataSource[i].material.includes(materialCode)", this.dataSource[i].material.includes(materialCode), "this.dataSource[i].material", this.dataSource[i].material, newQty);

      if (this.dataSource[i].material.includes(materialCode)) {
        this.dataSource[i].quantity = newQty;
        break;
      }
    }
  }

  selectStorage(index, data) {
    this.dataSource[index]['batch'] = data?.charg;
  }

  returnDataToBooking() {
    return { data: this.dataSource, componentMatchingWithWeighing: this.bomAndMaterialMatch, isMixVaildated: this.isMixVaildated };
  }

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }


  async createBatchWiseSplitComponent(componentData: any[]) {
    // let remainingQty = data.qty;
    let newStock = [];

    for (let i = 0; i < componentData.length; i++) {
      let stockBatchArray = componentData?.[i]?.component_storage_location?.mstock;
      let finalQuantity = componentData?.[i]?.finalQuantity;
      let material = componentData?.[i]?.material;
      let moisture = componentData?.[i]?.moisture;

      console.log("finalQuantity", finalQuantity);


      let batchSumation = 0;
      let batchConsumed = 0;

      let haveBatch = this.hasBatchWithValue(stockBatchArray);
      if (haveBatch) {

        for (let j = 0; j < stockBatchArray.length; j++) {

          const batchQuantity = stockBatchArray?.[j].clabs;
          const indexZeroQty = stockBatchArray?.[0].clabs;
          if (stockBatchArray?.[j]?.charg) {



            console.log("batchSumation > batchConsumed", batchSumation, " ", batchConsumed);

            //! -------------This Condition Tobe checked on zero index------------
            if (indexZeroQty > finalQuantity) {
              let newItem = { ...componentData[i] };
              newItem.quantity = finalQuantity;
              newItem.selectedStorage = stockBatchArray[j];
              newItem.batch = stockBatchArray?.[j]?.charg;
              // newItem.finalQuantity = batchQuantity;
              newItem.finalQuantity = Number((finalQuantity * (1 - (moisture / 100))).toFixed(3));
              newStock.push(newItem);

              if (stockBatchArray.length == 1 && batchQuantity < batchConsumed) {
                console.log(material, "Last remaning batchConsumed", batchConsumed);
                let newItem = { ...componentData[i] };
                newItem.quantity = batchConsumed;
                newItem.selectedStorage = stockBatchArray[j];
                newItem.batch = stockBatchArray?.[j]?.charg;
                newItem.finalQuantity = Number((batchConsumed * (1 - (moisture / 100))).toFixed(3));
                newStock.push(newItem);
              }
              break;
            }


            if (batchQuantity > batchConsumed && batchConsumed != 0) {

              console.log("Split batchQuantity", batchQuantity);
              console.log("Split finalQuantity", finalQuantity);
              let newItem = { ...componentData[i] };
              // const last = batchSumation - finalQuantity;
              const last = finalQuantity - batchSumation;

              newItem.quantity = last;
              newItem.selectedStorage = stockBatchArray[j];
              newItem.batch = stockBatchArray?.[j]?.charg;
              newItem.finalQuantity = Number((last * (1 - (moisture / 100))).toFixed(3));
              newStock.push(newItem);

              break;
            }
            else {
              batchSumation += batchQuantity;
              batchConsumed = finalQuantity - batchSumation;
              let newItem = { ...componentData[i] };
              newItem.quantity = batchQuantity;
              newItem.selectedStorage = stockBatchArray[j];
              newItem.batch = stockBatchArray?.[j]?.charg;
              newItem.finalQuantity = Number((batchQuantity * (1 - (moisture / 100))).toFixed(3));
              newStock.push(newItem);
              console.log("Split batchSumation", j, batchSumation);
              console.log("Split batchConsumed", j, batchConsumed);

            }
            console.log("Split batchSumation", batchSumation);
            console.log("Split batchConsumed", batchConsumed);

          }

          const isLastIndex = stockBatchArray.length - 1;
          if (isLastIndex == j && batchQuantity < batchConsumed) {
            console.log(material, "Last remaning batchConsumed", batchConsumed);
            let newItem = { ...componentData[i] };
            newItem.quantity = batchConsumed;
            newItem.selectedStorage = stockBatchArray[j];
            newItem.batch = stockBatchArray?.[j]?.charg;
            newItem.finalQuantity = Number((batchConsumed * (1 - (moisture / 100))).toFixed(3));
            newStock.push(newItem);
          }
        }


      }
      else {
        const getBatchIndex = await this.getGreaterBatch(stockBatchArray, finalQuantity);

        let newItem = { ...componentData[i] };
        newStock.push(newItem);
        newItem.finalQuantity = Number(((newItem?.quantity) * (1 - (moisture / 100))).toFixed(3));
        newItem.selectedStorage = stockBatchArray[getBatchIndex] ? stockBatchArray[getBatchIndex] :
          stockBatchArray?.[0] ? stockBatchArray?.[0] : [];
      }
    }

    this.dataSource = newStock;
    console.log("New Stock---------------", newStock);
  }

  hasBatchWithValue(dataArray) {
    return dataArray.some(stockItem => stockItem.charg.trim() !== "");
  }

  async getGreaterBatch(stock, finalQty) {
    return stock.findIndex(item => item?.clabs >= finalQty);
  }

}
