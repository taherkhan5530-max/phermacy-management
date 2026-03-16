import { db, productsTable } from "@workspace/db";

const categories = ["Antibiotic", "Analgesic", "Antiviral", "Antifungal", "Antihistamine", "Antacid", "Vitamin", "Cardiovascular", "Diabetes", "Respiratory"];

const manufacturers = ["MedPharma", "HealthCorp", "BioSynth", "PharmaGen", "CureLab", "MedixCo", "VitaPharm", "GlobalMed", "PrimeCure", "AlphaDrug"];

const medicines = [
  { name: "Amoxicillin 500mg", category: "Antibiotic" },
  { name: "Ciprofloxacin 250mg", category: "Antibiotic" },
  { name: "Azithromycin 500mg", category: "Antibiotic" },
  { name: "Doxycycline 100mg", category: "Antibiotic" },
  { name: "Metronidazole 400mg", category: "Antibiotic" },
  { name: "Trimethoprim 200mg", category: "Antibiotic" },
  { name: "Erythromycin 250mg", category: "Antibiotic" },
  { name: "Clarithromycin 500mg", category: "Antibiotic" },
  { name: "Penicillin V 250mg", category: "Antibiotic" },
  { name: "Cephalexin 500mg", category: "Antibiotic" },
  { name: "Paracetamol 500mg", category: "Analgesic" },
  { name: "Ibuprofen 400mg", category: "Analgesic" },
  { name: "Aspirin 75mg", category: "Analgesic" },
  { name: "Naproxen 250mg", category: "Analgesic" },
  { name: "Diclofenac 50mg", category: "Analgesic" },
  { name: "Codeine 30mg", category: "Analgesic" },
  { name: "Tramadol 50mg", category: "Analgesic" },
  { name: "Celecoxib 200mg", category: "Analgesic" },
  { name: "Mefenamic Acid 500mg", category: "Analgesic" },
  { name: "Ketoprofen 100mg", category: "Analgesic" },
  { name: "Acyclovir 400mg", category: "Antiviral" },
  { name: "Oseltamivir 75mg", category: "Antiviral" },
  { name: "Valacyclovir 500mg", category: "Antiviral" },
  { name: "Ribavirin 200mg", category: "Antiviral" },
  { name: "Famciclovir 250mg", category: "Antiviral" },
  { name: "Fluconazole 150mg", category: "Antifungal" },
  { name: "Clotrimazole 1% Cream", category: "Antifungal" },
  { name: "Itraconazole 100mg", category: "Antifungal" },
  { name: "Ketoconazole 200mg", category: "Antifungal" },
  { name: "Terbinafine 250mg", category: "Antifungal" },
  { name: "Cetirizine 10mg", category: "Antihistamine" },
  { name: "Loratadine 10mg", category: "Antihistamine" },
  { name: "Fexofenadine 120mg", category: "Antihistamine" },
  { name: "Chlorphenamine 4mg", category: "Antihistamine" },
  { name: "Diphenhydramine 25mg", category: "Antihistamine" },
  { name: "Omeprazole 20mg", category: "Antacid" },
  { name: "Lansoprazole 30mg", category: "Antacid" },
  { name: "Ranitidine 150mg", category: "Antacid" },
  { name: "Pantoprazole 40mg", category: "Antacid" },
  { name: "Esomeprazole 40mg", category: "Antacid" },
  { name: "Magnesium Hydroxide 400mg", category: "Antacid" },
  { name: "Vitamin C 1000mg", category: "Vitamin" },
  { name: "Vitamin D3 1000IU", category: "Vitamin" },
  { name: "Vitamin B12 500mcg", category: "Vitamin" },
  { name: "Folic Acid 5mg", category: "Vitamin" },
  { name: "Vitamin E 400IU", category: "Vitamin" },
  { name: "Multivitamin Complex", category: "Vitamin" },
  { name: "Zinc Sulphate 220mg", category: "Vitamin" },
  { name: "Iron Ferrous Sulphate 200mg", category: "Vitamin" },
  { name: "Calcium Carbonate 500mg", category: "Vitamin" },
  { name: "Vitamin A 5000IU", category: "Vitamin" },
  { name: "Atorvastatin 20mg", category: "Cardiovascular" },
  { name: "Amlodipine 5mg", category: "Cardiovascular" },
  { name: "Lisinopril 10mg", category: "Cardiovascular" },
  { name: "Metoprolol 50mg", category: "Cardiovascular" },
  { name: "Ramipril 5mg", category: "Cardiovascular" },
  { name: "Simvastatin 40mg", category: "Cardiovascular" },
  { name: "Losartan 50mg", category: "Cardiovascular" },
  { name: "Bisoprolol 5mg", category: "Cardiovascular" },
  { name: "Warfarin 5mg", category: "Cardiovascular" },
  { name: "Clopidogrel 75mg", category: "Cardiovascular" },
  { name: "Digoxin 0.25mg", category: "Cardiovascular" },
  { name: "Furosemide 40mg", category: "Cardiovascular" },
  { name: "Spironolactone 25mg", category: "Cardiovascular" },
  { name: "Metformin 500mg", category: "Diabetes" },
  { name: "Glibenclamide 5mg", category: "Diabetes" },
  { name: "Glimepiride 2mg", category: "Diabetes" },
  { name: "Sitagliptin 100mg", category: "Diabetes" },
  { name: "Insulin Glargine 100IU/ml", category: "Diabetes" },
  { name: "Empagliflozin 10mg", category: "Diabetes" },
  { name: "Pioglitazone 15mg", category: "Diabetes" },
  { name: "Acarbose 50mg", category: "Diabetes" },
  { name: "Liraglutide 1.2mg", category: "Diabetes" },
  { name: "Dapagliflozin 10mg", category: "Diabetes" },
  { name: "Salbutamol 2mg", category: "Respiratory" },
  { name: "Beclomethasone Inhaler", category: "Respiratory" },
  { name: "Theophylline 200mg", category: "Respiratory" },
  { name: "Montelukast 10mg", category: "Respiratory" },
  { name: "Ipratropium Inhaler", category: "Respiratory" },
  { name: "Fluticasone Inhaler", category: "Respiratory" },
  { name: "Budesonide 200mcg", category: "Respiratory" },
  { name: "Salmeterol 25mcg Inhaler", category: "Respiratory" },
  { name: "Tiotropium 18mcg", category: "Respiratory" },
  { name: "Guaifenesin 200mg", category: "Respiratory" },
  { name: "Bromhexine 8mg", category: "Respiratory" },
  { name: "Ambroxol 30mg", category: "Respiratory" },
  { name: "Dextromethorphan 15mg", category: "Respiratory" },
  { name: "Promethazine 25mg", category: "Antihistamine" },
  { name: "Hydroxyzine 25mg", category: "Antihistamine" },
  { name: "Methylprednisolone 4mg", category: "Analgesic" },
  { name: "Prednisolone 5mg", category: "Analgesic" },
  { name: "Hydrocortisone 10mg", category: "Analgesic" },
  { name: "Dexamethasone 0.5mg", category: "Analgesic" },
  { name: "Loperamide 2mg", category: "Antacid" },
  { name: "Domperidone 10mg", category: "Antacid" },
  { name: "Metoclopramide 10mg", category: "Antacid" },
  { name: "Ondansetron 4mg", category: "Antacid" },
  { name: "Bisacodyl 5mg", category: "Antacid" },
  { name: "Lactulose 3.35g/5ml", category: "Antacid" },
];

function generateSKU(index: number): string {
  return `MED-${String(index + 1).padStart(4, "0")}`;
}

function generateBatchNo(index: number): string {
  const year = 2024 + (index % 2);
  return `BT${year}-${String((index % 100) + 1).padStart(3, "0")}`;
}

function generateExpiryDate(index: number): string {
  const year = 2026 + (index % 3);
  const month = String((index % 12) + 1).padStart(2, "0");
  return `${year}-${month}-01`;
}

function generatePrice(index: number): string {
  const base = 5 + (index % 50) * 2.5;
  return base.toFixed(2);
}

function generateStock(index: number): number {
  return 20 + (index % 200);
}

async function seed() {
  console.log("Seeding 100 medicines...");

  const records = medicines.map((med, i) => ({
    name: med.name,
    sku: generateSKU(i),
    category: med.category,
    batchNo: generateBatchNo(i),
    manufacturer: manufacturers[i % manufacturers.length],
    price: generatePrice(i),
    stockLevel: generateStock(i),
    expiryDate: generateExpiryDate(i),
  }));

  await db.insert(productsTable).values(records);
  console.log(`Successfully inserted ${records.length} medicines.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
