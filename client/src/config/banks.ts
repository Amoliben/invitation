import type { L } from "../../../shared/content.ts";

/** Common Ethiopian banks and wallets, offered as presets in the admin. Any name can still be typed in. */
export const BANK_PRESETS: L[] = [
  { en: "Commercial Bank of Ethiopia (CBE)", am: "የኢትዮጵያ ንግድ ባንክ (CBE)", om: "Baankii Daldala Itoophiyaa (CBE)" },
  { en: "Awash Bank", am: "አዋሽ ባንክ", om: "Baankii Awaash" },
  { en: "Dashen Bank", am: "ዳሽን ባንክ", om: "Baankii Daashin" },
  { en: "Bank of Abyssinia", am: "አቢሲንያ ባንክ", om: "Baankii Abisiiniyaa" },
  { en: "Wegagen Bank", am: "ወጋገን ባንክ", om: "Baankii Wagagan" },
  { en: "Hibret Bank", am: "ህብረት ባንክ", om: "Baankii Hibret" },
  { en: "Nib International Bank", am: "ንብ ኢንተርናሽናል ባንክ", om: "Baankii Idil-addunyaa Nib" },
  { en: "Cooperative Bank of Oromia", am: "የኦሮሚያ ኅብረት ሥራ ባንክ", om: "Baankii Hojii Gamtaa Oromiyaa" },
  { en: "Zemen Bank", am: "ዘመን ባንክ", om: "Baankii Zaman" },
  { en: "Abay Bank", am: "ዓባይ ባንክ", om: "Baankii Abbay" },
  { en: "Bunna Bank", am: "ቡና ባንክ", om: "Baankii Bunnaa" },
  { en: "Telebirr", am: "ቴሌብር", om: "Telebirr" },
  { en: "M-Pesa", am: "ኤም-ፔሳ", om: "M-Pesa" },
];

/** "1000481595324" → "1000 4815 9532 4" for reading; copying always uses the digits only. */
export const formatAccount = (n: string) => n.replace(/[\s-]/g, "").replace(/(.{4})(?=.)/g, "$1 ");
export const accountDigits = (n: string) => n.replace(/[\s-]/g, "");
export const isValidAccount = (n: string) => !n.trim() || /^[0-9][0-9 -]{3,40}$/.test(n.trim());
