const bazaarNames=['MALLI','KAVI','RANI','THENI','RUBY','KILI','RAJA','DEVI','SELVAM','VANI','POOJA','SUDHA'];
const bazaarTrades=['SILKS','BANGLES','SWEETS','SPICES','BAGS','SAREES','BEADS','JEWELS','TEXTILES','TAILORS','FRUITS','GARLANDS'];
const shopNames=[
  ['BELL BOOKS','SCHOOL BAGS','ANBU STORES','GARDEN BAKERY','பால் • MILK','UNIFORMS','PENCIL BOX','NAGAR MEDICALS','CYCLE WORKS'],
  ['மலர் • FLOWERS',...bazaarNames.flatMap(name=>bazaarTrades.map(trade=>name+' '+trade))],
  ['ERI NURSERY','LOTUS DAIRY','BUND TEA','LAKE TIFFIN','CANAL CYCLES','ERI RICE MILL'],
  ['BYTE CAFE','SHIFT TIFFIN','CAMPUS PRINT','LINK LAPTOPS','CODE COFFEE','TECH MOBILES'],
  ['JETTY TEA','DOCK DIESEL','KADAL NETS','PORT ICE','HARBOUR TYRES','MEEN FRY']
];
const shopColours=['#ac3456','#087766','#236493','#3175ad','#bd4528','#17836b','#b93d25','#7363a6'];

// Start a fresh draw on each visit. Use one random value per shop so changing
// the catalogue never changes the buildings, traffic or pedestrians.
function shopPicker(id){
  const available=shopNames[id].slice();
  return ()=>{
    if(!available.length)available.push(...shopNames[id]);
    const roll=rand();
    const [name]=available.splice(Math.floor(roll*available.length),1);
    return [name,shopColours[Math.floor(roll*shopColours.length)]];
  };
}
