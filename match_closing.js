// Complete update for all products in Kalamboli center based on report closing values
const centerId = ObjectId("69217eab688830141da10248");

const updates = [
  { productId: "69a8130fd9baeb92a204f56f", closing: 10, name: "Blue Patch cord 3 mtrs(BI)" },
  { productId: "69a8130fd9baeb92a204f55d", closing: 5, name: "Gpon ONU Vimatch(with cascade & adaptor)(Xpon & GPON )" },
  { productId: "69a8130fd9baeb92a204f5b5", closing: 1, name: "Ball" },
  { productId: "69a8130fd9baeb92a204f59f", closing: 5, name: "Wire Tape" },
  { productId: "69a8130fd9baeb92a204f586", closing: 1, name: "1x8 Empty Splitter Box" },
  { productId: "69a8130fd9baeb92a204f5a3", closing: 1, name: "Ball Pen (Natraj)" },
  { productId: "69a8130fd9baeb92a204f57b", closing: 2, name: "1x2 Green splitter with connector(BI)" },
  { productId: "69a8130fd9baeb92a204f582", closing: 1, name: "1x4 Green Cassette" },
  { productId: "69a8130fd9baeb92a204f5aa", closing: 10, name: "Cable Clip 12mm(Pkt)" },
  { productId: "69a8130fd9baeb92a204f580", closing: 1, name: "1x4 Green Splitter with Box(Loaded Cassette)" },
  { productId: "69a8130fd9baeb92a204f583", closing: 2, name: "1x8 Green Cassette (BI)" },
  { productId: "69a8130fd9baeb92a204f591", closing: 49, name: "Green Fast Connector(BI)" },
  { productId: "69a8130fd9baeb92a204f58b", closing: 86, name: "Big Sleeves" },
  { productId: "69a8130fd9baeb92a204f5a1", closing: 100, name: "Cable Tie 300mm(pkt)" },
  { productId: "69a8130fd9baeb92a204f590", closing: 30, name: "Blue Fast Connector(BI)" },
  { productId: "69a8130fd9baeb92a204f563", closing: 13, name: "Onu+Router (Syrotech) with adapter & Without cascade(BI)" },
  { productId: "69a8130fd9baeb92a204f59e", closing: 1, name: "Dr Tape" },
  { productId: "69a8130fd9baeb92a204f58c", closing: 138, name: "Small Sleeves" },
  { productId: "69a8130fd9baeb92a204f599", closing: 3, name: "Splicing Box 4 Way(BI)" },
  { productId: "69a8130fd9baeb92a204f5a6", closing: 1, name: "Tissue Packet" },
  { productId: "69bd1912b0b105909394a497", closing: 1, name: "Harpic" },
  { productId: "69a8130fd9baeb92a204f595", closing: 15, name: "Sleeve Protector Pen Type" },
  { productId: "69a8130fd9baeb92a204f5ae", closing: 1, name: "Floor Cleaner" },
  { productId: "69a8130fd9baeb92a204f564", closing: 910, name: "1F Drop Cable(BI)" },
  { productId: "69a8130fd9baeb92a204f5a9", closing: 100, name: "Cable Clip 4mm(Pkt)" },
  { productId: "69a8130fd9baeb92a204f598", closing: 8, name: "Splicing Box 2 Way(BI)" },
  { productId: "69a8130fd9baeb92a204f581", closing: 2, name: "1x16 Green Splitter with Box(Loaded Cassette)" },
  { productId: "69a8130fd9baeb92a204f570", closing: 5, name: "Green Patch cord 3 mtrs(BI)" },
  { productId: "69a8130fd9baeb92a204f5b1", closing: 1, name: "Handwash" }
];

print("Starting update for Kalamboli center...");
print("========================================\n");

let updatedCount = 0;
let createdCount = 0;

updates.forEach(update => {
  const result = db.centerstocks.updateOne(
    {
      center: centerId,
      product: ObjectId(update.productId)
    },
    {
      $set: {
        totalQuantity: update.closing,
        availableQuantity: update.closing,
        inTransitQuantity: 0,
        consumedQuantity: 0,
        lastUpdated: new Date()
      }
    },
    { upsert: true }
  );
  
  if (result.matchedCount > 0) {
    updatedCount++;
    print(`✓ Updated: ${update.name} -> ${update.closing}`);
  } else if (result.upsertedCount > 0) {
    createdCount++;
    print(`✓ Created: ${update.name} -> ${update.closing}`);
  }
});

print("\n========================================");
print(`Update completed!`);
print(`Updated products: ${updatedCount}`);
print(`Created products: ${createdCount}`);
print(`Total products processed: ${updates.length}`);
print("========================================");