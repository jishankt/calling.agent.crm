// Comprehensive National Tax / TRN / VAT identification formats for all 196 Countries
export const COMPREHENSIVE_TAX_RULES = {
  "united arab emirates": {
    label: "TRN",
    description: "15 digits TRN",
    exactDigits: "15 digits",
    pattern: /^[0-9]{15}$/i,
    placeholder: "e.g., 100123456789003 (15 digits)"
  },
  "saudi arabia": {
    label: "VAT / TIN",
    description: "15 digits VAT / TIN",
    exactDigits: "15 digits",
    pattern: /^3[0-9]{13}3$/i,
    placeholder: "e.g., 300000000000003 (15 digits)"
  },
  "oman": {
    label: "VATIN",
    description: "12 digits VATIN",
    exactDigits: "12 digits",
    pattern: /^(OM)?[0-9]{10,12}$/i,
    placeholder: "e.g., OM1234567890 (12 digits)"
  },
  "bahrain": {
    label: "TRN",
    description: "15 digits TRN",
    exactDigits: "15 digits",
    pattern: /^[0-9]{15}$/i,
    placeholder: "e.g., 200000000000002 (15 digits)"
  },
  "qatar": {
    label: "TIN",
    description: "10 digits TIN",
    exactDigits: "10 digits",
    pattern: /^[0-9]{10}$/i,
    placeholder: "e.g., 1234567890 (10 digits)"
  },
  "kuwait": {
    label: "TIN",
    description: "10 digits TIN",
    exactDigits: "10 digits",
    pattern: /^[0-9]{10}$/i,
    placeholder: "e.g., 1234567890 (10 digits)"
  },
  "egypt": {
    label: "Tax Card / TRN",
    description: "9 digits Tax Card / TRN",
    exactDigits: "9 digits",
    pattern: /^([0-9]{9}|[0-9]{3}-[0-9]{3}-[0-9]{3})$/i,
    placeholder: "e.g., 123-456-789 (9 digits)"
  },
  "jordan": {
    label: "TIN",
    description: "8 to 10 digits TIN",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 12345678 (8-10 digits)"
  },
  "lebanon": {
    label: "MOF TIN",
    description: "7 to 8 digits MOF TIN",
    exactDigits: "7 to 8 digits",
    pattern: /^[0-9]{7,8}$/i,
    placeholder: "e.g., 1234567 (7-8 digits)"
  },
  "turkey": {
    label: "VKN",
    description: "10 digits VKN",
    exactDigits: "10 digits",
    pattern: /^[0-9]{10}$/i,
    placeholder: "e.g., 1234567890 (10 digits)"
  },
  "iraq": {
    label: "TIN",
    description: "8 to 10 digits TIN",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 1234567890"
  },
  "iran": {
    label: "National ID / TIN",
    description: "10 or 11 digits National ID / TIN",
    exactDigits: "10 or 11 digits",
    pattern: /^[0-9]{10,11}$/i,
    placeholder: "e.g., 10101234567"
  },
  "israel": {
    label: "VAT / H.P.",
    description: "9 digits VAT / H.P.",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 512345678 (9 digits)"
  },
  "palestine": {
    label: "TIN",
    description: "9 digits TIN",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789 (9 digits)"
  },
  "syria": {
    label: "TIN",
    description: "8 to 10 digits TIN",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 12345678"
  },
  "yemen": {
    label: "TIN",
    description: "8 to 10 digits TIN",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 12345678"
  },
  "india": {
    label: "GSTIN",
    description: "15 characters GSTIN",
    exactDigits: "15 characters",
    pattern: /^[0-9]{2}[A-Za-z]{5}[0-9]{4}[A-Za-z]{1}[1-9A-Za-z]{1}Z[0-9A-Za-z]{1}$/i,
    placeholder: "e.g., 22AAAAA0000A1Z5 (15 chars)"
  },
  "pakistan": {
    label: "NTN / STRN",
    description: "7 to 13 digits NTN / STRN",
    exactDigits: "7 to 13 digits",
    pattern: /^([0-9]{7}-[0-9]{1}|[0-9]{8}|[0-9]{13})$/i,
    placeholder: "e.g., 1234567-8"
  },
  "bangladesh": {
    label: "BIN / e-TIN",
    description: "12 or 13 digits BIN / e-TIN",
    exactDigits: "12 or 13 digits",
    pattern: /^[0-9]{12,13}$/i,
    placeholder: "e.g., 123456789012 (12-13 digits)"
  },
  "sri lanka": {
    label: "TIN / VAT",
    description: "9 to 12 digits TIN / VAT",
    exactDigits: "9 to 12 digits",
    pattern: /^[0-9]{9,12}$/i,
    placeholder: "e.g., 123456789 (9-12 digits)"
  },
  "nepal": {
    label: "PAN / VAT",
    description: "9 digits PAN / VAT",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789 (9 digits)"
  },
  "bhutan": {
    label: "TPN",
    description: "8 to 10 characters TPN",
    exactDigits: "8 to 10 characters",
    pattern: /^[A-Za-z0-9]{8,10}$/i,
    placeholder: "e.g., 12345678 (8-10 chars)"
  },
  "maldives": {
    label: "TIN",
    description: "7 or 10 digits TIN",
    exactDigits: "7 or 10 digits",
    pattern: /^[0-9]{7,10}$/i,
    placeholder: "e.g., 1001234 (7-10 digits)"
  },
  "afghanistan": {
    label: "TIN",
    description: "10 digits TIN",
    exactDigits: "10 digits",
    pattern: /^[0-9]{10}$/i,
    placeholder: "e.g., 1234567890 (10 digits)"
  },
  "china": {
    label: "USCC",
    description: "18 characters USCC",
    exactDigits: "18 characters",
    pattern: /^[0-9A-HJ-NP-RT-UW-Ya-hj-np-rt-uw-y]{18}$/i,
    placeholder: "e.g., 913100007718293041 (18 chars)"
  },
  "hong kong": {
    label: "BRN",
    description: "8 digits BRN",
    exactDigits: "8 digits",
    pattern: /^[0-9]{8}(-[0-9]{3})?$/i,
    placeholder: "e.g., 12345678-000 (8 digits)"
  },
  "taiwan": {
    label: "BAN",
    description: "8 digits BAN",
    exactDigits: "8 digits",
    pattern: /^[0-9]{8}$/i,
    placeholder: "e.g., 12345678 (8 digits)"
  },
  "japan": {
    label: "Corporate No / T-No",
    description: "13 digits Corporate No / T-No",
    exactDigits: "13 digits",
    pattern: /^(T)?[0-9]{13}$/i,
    placeholder: "e.g., T1234567890123 (13 digits)"
  },
  "south korea": {
    label: "BRN",
    description: "10 digits BRN",
    exactDigits: "10 digits",
    pattern: /^([0-9]{10}|[0-9]{3}-[0-9]{2}-[0-9]{5})$/i,
    placeholder: "e.g., 123-45-67890 (10 digits)"
  },
  "north korea": {
    label: "BRN / TIN",
    description: "8 to 12 digits BRN / TIN",
    exactDigits: "8 to 12 digits",
    pattern: /^[0-9]{8,12}$/i,
    placeholder: "e.g., 12345678"
  },
  "mongolia": {
    label: "TTD",
    description: "7 or 8 digits TTD",
    exactDigits: "7 or 8 digits",
    pattern: /^[0-9]{7,8}$/i,
    placeholder: "e.g., 1234567 (7-8 digits)"
  },
  "singapore": {
    label: "UEN / GST",
    description: "9 or 10 characters UEN / GST",
    exactDigits: "9 or 10 characters",
    pattern: /^([0-9]{9}[A-Za-z]|[TSRCtsrc][0-9]{2}[A-Za-z]{2}[0-9]{4}[A-Za-z]|[0-9]{8}[A-Za-z])$/i,
    placeholder: "e.g., 200812345M (9-10 chars)"
  },
  "malaysia": {
    label: "SST / TIN",
    description: "10 to 14 characters SST / TIN",
    exactDigits: "10 to 14 characters",
    pattern: /^[A-Za-z0-9\-]{10,14}$/i,
    placeholder: "e.g., W10-1808-32000018"
  },
  "indonesia": {
    label: "NPWP",
    description: "15 or 16 digits NPWP",
    exactDigits: "15 or 16 digits",
    pattern: /^([0-9]{15,16}|[0-9]{2}\.[0-9]{3}\.[0-9]{3}\.[0-9]{1}-[0-9]{3}\.[0-9]{3})$/i,
    placeholder: "e.g., 01.234.567.8-901.000"
  },
  "philippines": {
    label: "TIN",
    description: "9 to 12 digits TIN",
    exactDigits: "9 to 12 digits",
    pattern: /^([0-9]{9}|[0-9]{12}|[0-9]{3}-[0-9]{3}-[0-9]{3}(-[0-9]{3})?)$/i,
    placeholder: "e.g., 123-456-789-000"
  },
  "thailand": {
    label: "TIN",
    description: "13 digits TIN",
    exactDigits: "13 digits",
    pattern: /^[0-9]{13}$/i,
    placeholder: "e.g., 0105551234567 (13 digits)"
  },
  "vietnam": {
    label: "MST",
    description: "10 or 13 digits MST",
    exactDigits: "10 or 13 digits",
    pattern: /^([0-9]{10}|[0-9]{13}|[0-9]{10}-[0-9]{3})$/i,
    placeholder: "e.g., 0123456789"
  },
  "cambodia": {
    label: "VATTIN",
    description: "9 or 10 digits VATTIN",
    exactDigits: "9 or 10 digits",
    pattern: /^[A-Za-z0-9]{9,10}$/i,
    placeholder: "e.g., K00123456 (9-10 chars)"
  },
  "laos": {
    label: "TIN",
    description: "10 to 12 digits TIN",
    exactDigits: "10 to 12 digits",
    pattern: /^[0-9]{10,12}$/i,
    placeholder: "e.g., 1234567890"
  },
  "myanmar": {
    label: "TIN",
    description: "10 digits TIN",
    exactDigits: "10 digits",
    pattern: /^[0-9]{10}$/i,
    placeholder: "e.g., 1234567890 (10 digits)"
  },
  "brunei": {
    label: "ROC / TIN",
    description: "8 to 10 characters ROC / TIN",
    exactDigits: "8 to 10 characters",
    pattern: /^[A-Za-z0-9]{8,10}$/i,
    placeholder: "e.g., RC20001234"
  },
  "timor-leste": {
    label: "TIN",
    description: "7 to 9 digits TIN",
    exactDigits: "7 to 9 digits",
    pattern: /^[0-9]{7,9}$/i,
    placeholder: "e.g., 1234567 (7-9 digits)"
  },
  "australia": {
    label: "ABN",
    description: "11 digits ABN",
    exactDigits: "11 digits",
    pattern: /^([0-9]{11}|[0-9]{2}\s?[0-9]{3}\s?[0-9]{3}\s?[0-9]{3})$/i,
    placeholder: "e.g., 51 824 753 556 (11 digits)"
  },
  "new zealand": {
    label: "IRD No",
    description: "8 or 9 digits IRD No",
    exactDigits: "8 or 9 digits",
    pattern: /^([0-9]{8,9}|[0-9]{2,3}-[0-9]{3}-[0-9]{3})$/i,
    placeholder: "e.g., 12-345-678 (8-9 digits)"
  },
  "papua new guinea": {
    label: "TIN",
    description: "8 or 9 digits TIN",
    exactDigits: "8 or 9 digits",
    pattern: /^[0-9]{8,9}$/i,
    placeholder: "e.g., 12345678"
  },
  "fiji": {
    label: "TIN",
    description: "9 or 10 digits TIN",
    exactDigits: "9 or 10 digits",
    pattern: /^[0-9]{9,10}$/i,
    placeholder: "e.g., 123456789"
  },
  "solomon islands": {
    label: "TIN",
    description: "7 to 9 digits TIN",
    exactDigits: "7 to 9 digits",
    pattern: /^[0-9]{7,9}$/i,
    placeholder: "e.g., 1234567"
  },
  "vanuatu": {
    label: "CT / TIN",
    description: "6 to 8 digits CT / TIN",
    exactDigits: "6 to 8 digits",
    pattern: /^[0-9]{6,8}$/i,
    placeholder: "e.g., 123456"
  },
  "samoa": {
    label: "TIN",
    description: "7 to 9 digits TIN",
    exactDigits: "7 to 9 digits",
    pattern: /^[0-9]{7,9}$/i,
    placeholder: "e.g., 1234567"
  },
  "tonga": {
    label: "TIN",
    description: "7 to 9 digits TIN",
    exactDigits: "7 to 9 digits",
    pattern: /^[0-9]{7,9}$/i,
    placeholder: "e.g., 1234567"
  },
  "kiribati": {
    label: "TIN",
    description: "6 to 8 digits TIN",
    exactDigits: "6 to 8 digits",
    pattern: /^[0-9]{6,8}$/i,
    placeholder: "e.g., 123456"
  },
  "tuvalu": {
    label: "TIN",
    description: "5 to 7 digits TIN",
    exactDigits: "5 to 7 digits",
    pattern: /^[0-9]{5,7}$/i,
    placeholder: "e.g., 12345"
  },
  "nauru": {
    label: "TIN",
    description: "5 to 7 digits TIN",
    exactDigits: "5 to 7 digits",
    pattern: /^[0-9]{5,7}$/i,
    placeholder: "e.g., 12345"
  },
  "palau": {
    label: "TIN",
    description: "6 to 8 digits TIN",
    exactDigits: "6 to 8 digits",
    pattern: /^[0-9]{6,8}$/i,
    placeholder: "e.g., 123456"
  },
  "marshall islands": {
    label: "TIN",
    description: "6 to 8 digits TIN",
    exactDigits: "6 to 8 digits",
    pattern: /^[0-9]{6,8}$/i,
    placeholder: "e.g., 123456"
  },
  "micronesia": {
    label: "TIN",
    description: "6 to 8 digits TIN",
    exactDigits: "6 to 8 digits",
    pattern: /^[0-9]{6,8}$/i,
    placeholder: "e.g., 123456"
  },
  "united kingdom": {
    label: "VAT / UTR",
    description: "9 or 10 digits VAT / UTR",
    exactDigits: "9 or 10 digits",
    pattern: /^(GB)?([0-9]{9}|[0-9]{12}|HA[0-9]{3})$|^[0-9]{10}$/i,
    placeholder: "e.g., GB123456789"
  },
  "germany": {
    label: "USt-IdNr",
    description: "9 digits USt-IdNr",
    exactDigits: "9 digits",
    pattern: /^(DE)?[0-9]{9}$/i,
    placeholder: "e.g., DE123456789"
  },
  "france": {
    label: "Numéro de TVA",
    description: "11 characters Numéro de TVA",
    exactDigits: "11 characters",
    pattern: /^(FR)?[0-9A-Za-z]{2}[0-9]{9}$/i,
    placeholder: "e.g., FR12345678901"
  },
  "italy": {
    label: "Partita IVA",
    description: "11 digits Partita IVA",
    exactDigits: "11 digits",
    pattern: /^(IT)?[0-9]{11}$/i,
    placeholder: "e.g., IT12345678901"
  },
  "spain": {
    label: "NIF / CIF",
    description: "9 characters NIF / CIF",
    exactDigits: "9 characters",
    pattern: /^(ES)?[A-Za-z0-9][0-9]{7}[A-Za-z0-9]$/i,
    placeholder: "e.g., ESA12345678"
  },
  "netherlands": {
    label: "Btw-id",
    description: "12 characters Btw-id",
    exactDigits: "12 characters",
    pattern: /^(NL)?[0-9]{9}B[0-9]{2}$/i,
    placeholder: "e.g., NL123456789B01"
  },
  "belgium": {
    label: "n° TVA / BTW-nr",
    description: "10 digits n° TVA / BTW-nr",
    exactDigits: "10 digits",
    pattern: /^(BE)?[0-1]?[0-9]{9,10}$/i,
    placeholder: "e.g., BE0123456789"
  },
  "switzerland": {
    label: "UID / MWST",
    description: "9 digits UID / MWST",
    exactDigits: "9 digits",
    pattern: /^(CHE)?[0-9]{9}(TVA|MWST|IVA)?$|^(CHE-)?[0-9]{3}\.[0-9]{3}\.[0-9]{3}(\s?(MWST|TVA|IVA))?$/i,
    placeholder: "e.g., CHE-123.456.789"
  },
  "austria": {
    label: "UID",
    description: "8 digits UID",
    exactDigits: "8 digits",
    pattern: /^(AT)?U[0-9]{8}$/i,
    placeholder: "e.g., ATU12345678"
  },
  "sweden": {
    label: "Momsnr",
    description: "12 digits Momsnr",
    exactDigits: "12 digits",
    pattern: /^(SE)?[0-9]{12}$/i,
    placeholder: "e.g., SE123456789012"
  },
  "norway": {
    label: "Orgnr",
    description: "9 digits Orgnr",
    exactDigits: "9 digits",
    pattern: /^(NO)?[0-9]{9}(MVA)?$/i,
    placeholder: "e.g., NO123456789MVA"
  },
  "poland": {
    label: "NIP",
    description: "10 digits NIP",
    exactDigits: "10 digits",
    pattern: /^(PL)?[0-9]{10}$/i,
    placeholder: "e.g., PL1234567890"
  },
  "denmark": {
    label: "CVR",
    description: "8 digits CVR",
    exactDigits: "8 digits",
    pattern: /^(DK)?[0-9]{8}$/i,
    placeholder: "e.g., DK12345678"
  },
  "finland": {
    label: "ALV nro / Y-tunnus",
    description: "8 digits ALV nro / Y-tunnus",
    exactDigits: "8 digits",
    pattern: /^(FI)?[0-9]{8}$|^[0-9]{7}-[0-9]{1}$/i,
    placeholder: "e.g., FI12345678"
  },
  "ireland": {
    label: "VAT No",
    description: "8 or 9 characters VAT No",
    exactDigits: "8 or 9 characters",
    pattern: /^(IE)?[0-9][A-Za-z0-9\+\*][0-9]{5}[A-Za-z]{1,2}$/i,
    placeholder: "e.g., IE1234567T"
  },
  "portugal": {
    label: "NIF",
    description: "9 digits NIF",
    exactDigits: "9 digits",
    pattern: /^(PT)?[0-9]{9}$/i,
    placeholder: "e.g., PT123456789"
  },
  "greece": {
    label: "AFM / ΑΦΜ",
    description: "9 digits AFM / ΑΦΜ",
    exactDigits: "9 digits",
    pattern: /^(EL|GR)?[0-9]{9}$/i,
    placeholder: "e.g., EL123456789"
  },
  "czech republic": {
    label: "DIČ",
    description: "8 to 10 digits DIČ",
    exactDigits: "8 to 10 digits",
    pattern: /^(CZ)?[0-9]{8,10}$/i,
    placeholder: "e.g., CZ12345678"
  },
  "hungary": {
    label: "Adószám",
    description: "8 digits Adószám",
    exactDigits: "8 digits",
    pattern: /^(HU)?[0-9]{8}(-[0-9]{1}-[0-9]{2})?$/i,
    placeholder: "e.g., HU12345678"
  },
  "romania": {
    label: "CIF / CUI",
    description: "2 to 10 digits CIF / CUI",
    exactDigits: "2 to 10 digits",
    pattern: /^(RO)?[0-9]{2,10}$/i,
    placeholder: "e.g., RO12345678"
  },
  "bulgaria": {
    label: "EIK / VAT",
    description: "9 or 10 digits EIK / VAT",
    exactDigits: "9 or 10 digits",
    pattern: /^(BG)?[0-9]{9,10}$/i,
    placeholder: "e.g., BG123456789"
  },
  "croatia": {
    label: "OIB",
    description: "11 digits OIB",
    exactDigits: "11 digits",
    pattern: /^(HR)?[0-9]{11}$/i,
    placeholder: "e.g., HR12345678901"
  },
  "cyprus": {
    label: "TIC",
    description: "9 characters TIC",
    exactDigits: "9 characters",
    pattern: /^(CY)?[0-9]{8}[A-Za-z]$/i,
    placeholder: "e.g., CY12345678A"
  },
  "estonia": {
    label: "KMKR",
    description: "9 digits KMKR",
    exactDigits: "9 digits",
    pattern: /^(EE)?[0-9]{9}$/i,
    placeholder: "e.g., EE123456789"
  },
  "latvia": {
    label: "PVN",
    description: "11 digits PVN",
    exactDigits: "11 digits",
    pattern: /^(LV)?[0-9]{11}$/i,
    placeholder: "e.g., LV12345678901"
  },
  "lithuania": {
    label: "PVM kodas",
    description: "9 or 12 digits PVM kodas",
    exactDigits: "9 or 12 digits",
    pattern: /^(LT)?([0-9]{9}|[0-9]{12})$/i,
    placeholder: "e.g., LT123456789"
  },
  "luxembourg": {
    label: "No. TVA",
    description: "8 digits No. TVA",
    exactDigits: "8 digits",
    pattern: /^(LU)?[0-9]{8}$/i,
    placeholder: "e.g., LU12345678"
  },
  "malta": {
    label: "VAT No",
    description: "8 digits VAT No",
    exactDigits: "8 digits",
    pattern: /^(MT)?[0-9]{8}$/i,
    placeholder: "e.g., MT12345678"
  },
  "slovakia": {
    label: "IČ DPH",
    description: "10 digits IČ DPH",
    exactDigits: "10 digits",
    pattern: /^(SK)?[0-9]{10}$/i,
    placeholder: "e.g., SK1234567890"
  },
  "slovenia": {
    label: "ID za DDV",
    description: "8 digits ID za DDV",
    exactDigits: "8 digits",
    pattern: /^(SI)?[0-9]{8}$/i,
    placeholder: "e.g., SI12345678"
  },
  "iceland": {
    label: "VSK",
    description: "5 or 6 digits VSK",
    exactDigits: "5 or 6 digits",
    pattern: /^(IS)?[0-9]{5,6}$/i,
    placeholder: "e.g., IS123456"
  },
  "liechtenstein": {
    label: "MWST / UID",
    description: "5 or 9 digits MWST / UID",
    exactDigits: "5 or 9 digits",
    pattern: /^[0-9]{5,9}$/i,
    placeholder: "e.g., 12345"
  },
  "monaco": {
    label: "n° TVA",
    description: "11 characters n° TVA",
    exactDigits: "11 characters",
    pattern: /^(FR)?[0-9A-Za-z]{2}[0-9]{9}$/i,
    placeholder: "e.g., FR12345678901"
  },
  "andorra": {
    label: "NRT",
    description: "8 characters NRT",
    exactDigits: "8 characters",
    pattern: /^[A-Za-z][0-9]{6}[A-Za-z]$/i,
    placeholder: "e.g., A123456B"
  },
  "san marino": {
    label: "COE",
    description: "5 digits COE",
    exactDigits: "5 digits",
    pattern: /^[0-9]{5}$/i,
    placeholder: "e.g., 12345 (5 digits)"
  },
  "vatican city": {
    label: "Fiscal Code",
    description: "6 to 11 characters Fiscal Code",
    exactDigits: "6 to 11 characters",
    pattern: /^[A-Za-z0-9]{6,11}$/i,
    placeholder: "e.g., SCV12345"
  },
  "russia": {
    label: "INN",
    description: "10 or 12 digits INN",
    exactDigits: "10 or 12 digits",
    pattern: /^[0-9]{10}|[0-9]{12}$/i,
    placeholder: "e.g., 7701234567"
  },
  "ukraine": {
    label: "EDRPOU / IPN",
    description: "8, 10, or 12 digits EDRPOU / IPN",
    exactDigits: "8, 10, or 12 digits",
    pattern: /^[0-9]{8}|[0-9]{10}|[0-9]{12}$/i,
    placeholder: "e.g., 12345678"
  },
  "belarus": {
    label: "UNP",
    description: "9 digits UNP",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789 (9 digits)"
  },
  "moldova": {
    label: "IDNO / Cod Fiscal",
    description: "13 digits IDNO / Cod Fiscal",
    exactDigits: "13 digits",
    pattern: /^[0-9]{13}$/i,
    placeholder: "e.g., 1234567890123"
  },
  "serbia": {
    label: "PIB",
    description: "9 digits PIB",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789 (9 digits)"
  },
  "bosnia and herzegovina": {
    label: "JIB / PIB",
    description: "12 or 13 digits JIB / PIB",
    exactDigits: "12 or 13 digits",
    pattern: /^[0-9]{12,13}$/i,
    placeholder: "e.g., 4200123450000"
  },
  "albania": {
    label: "NIPT",
    description: "10 characters NIPT",
    exactDigits: "10 characters",
    pattern: /^[A-Za-z][0-9]{8}[A-Za-z]$/i,
    placeholder: "e.g., K12345678L"
  },
  "north macedonia": {
    label: "EDB",
    description: "13 digits EDB",
    exactDigits: "13 digits",
    pattern: /^[0-9]{13}$/i,
    placeholder: "e.g., 4030123456789"
  },
  "montenegro": {
    label: "PIB",
    description: "8 digits PIB",
    exactDigits: "8 digits",
    pattern: /^[0-9]{8}$/i,
    placeholder: "e.g., 12345678 (8 digits)"
  },
  "kosovo": {
    label: "NUI / Fiscal No",
    description: "9 digits NUI / Fiscal No",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 600123456"
  },
  "georgia": {
    label: "TIN",
    description: "9 digits TIN",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789 (9 digits)"
  },
  "armenia": {
    label: "TIN / HVHH",
    description: "8 digits TIN / HVHH",
    exactDigits: "8 digits",
    pattern: /^[0-9]{8}$/i,
    placeholder: "e.g., 12345678 (8 digits)"
  },
  "azerbaijan": {
    label: "VOEN",
    description: "10 digits VOEN",
    exactDigits: "10 digits",
    pattern: /^[0-9]{10}$/i,
    placeholder: "e.g., 1234567890 (10 digits)"
  },
  "kazakhstan": {
    label: "BIN / IIN",
    description: "12 digits BIN / IIN",
    exactDigits: "12 digits",
    pattern: /^[0-9]{12}$/i,
    placeholder: "e.g., 123456789012 (12 digits)"
  },
  "uzbekistan": {
    label: "INN / STIR",
    description: "9 digits INN / STIR",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789 (9 digits)"
  },
  "turkmenistan": {
    label: "TIN",
    description: "8 to 10 digits TIN",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 12345678"
  },
  "kyrgyzstan": {
    label: "INN",
    description: "14 digits INN",
    exactDigits: "14 digits",
    pattern: /^[0-9]{14}$/i,
    placeholder: "e.g., 12345678901234"
  },
  "tajikistan": {
    label: "INN",
    description: "9 digits INN",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789 (9 digits)"
  },
  "united states": {
    label: "EIN / SSN",
    description: "9 digits EIN / SSN",
    exactDigits: "9 digits",
    pattern: /^([0-9]{9}|[0-9]{2}-[0-9]{7})$/i,
    placeholder: "e.g., 12-3456789 (9 digits)"
  },
  "canada": {
    label: "BN / GST",
    description: "9 digits BN / GST",
    exactDigits: "9 digits",
    pattern: /^([0-9]{9}|[0-9]{9}RT[0-9]{4})$/i,
    placeholder: "e.g., 123456789RT0001"
  },
  "mexico": {
    label: "RFC",
    description: "12 or 13 characters RFC",
    exactDigits: "12 or 13 characters",
    pattern: /^[A-Za-z&]{3,4}[0-9]{6}[A-Za-z0-9]{3}$/i,
    placeholder: "e.g., ABC120315HD1"
  },
  "brazil": {
    label: "CNPJ / CPF",
    description: "11 or 14 digits CNPJ / CPF",
    exactDigits: "11 or 14 digits",
    pattern: /^([0-9]{11}|[0-9]{14}|[0-9]{2}\.[0-9]{3}\.[0-9]{3}\/[0-9]{4}-[0-9]{2}|[0-9]{3}\.[0-9]{3}\.[0-9]{3}-[0-9]{2})$/i,
    placeholder: "e.g., 12.345.678/0001-90"
  },
  "argentina": {
    label: "CUIT",
    description: "11 digits CUIT",
    exactDigits: "11 digits",
    pattern: /^([0-9]{11}|[0-9]{2}-[0-9]{8}-[0-9]{1})$/i,
    placeholder: "e.g., 30-12345678-9"
  },
  "colombia": {
    label: "NIT",
    description: "9 or 10 digits NIT",
    exactDigits: "9 or 10 digits",
    pattern: /^([0-9]{9,10}|[0-9]{9}-[0-9]{1})$/i,
    placeholder: "e.g., 900123456-1"
  },
  "chile": {
    label: "RUT",
    description: "8 or 9 characters RUT",
    exactDigits: "8 or 9 characters",
    pattern: /^([0-9]{7,8}-[0-9Kk]|[0-9]{1,2}\.[0-9]{3}\.[0-9]{3}-[0-9Kk])$/i,
    placeholder: "e.g., 76.123.456-K"
  },
  "peru": {
    label: "RUC",
    description: "11 digits RUC",
    exactDigits: "11 digits",
    pattern: /^[0-9]{11}$/i,
    placeholder: "e.g., 20123456789 (11 digits)"
  },
  "venezuela": {
    label: "RIF",
    description: "9 or 10 characters RIF",
    exactDigits: "9 or 10 characters",
    pattern: /^[JjVvGgEePp][0-9]{8,9}$/i,
    placeholder: "e.g., J123456789"
  },
  "ecuador": {
    label: "RUC",
    description: "13 digits RUC",
    exactDigits: "13 digits",
    pattern: /^[0-9]{13}$/i,
    placeholder: "e.g., 1790012345001 (13 digits)"
  },
  "bolivia": {
    label: "NIT",
    description: "9 to 13 digits NIT",
    exactDigits: "9 to 13 digits",
    pattern: /^[0-9]{9,13}$/i,
    placeholder: "e.g., 1023456789"
  },
  "paraguay": {
    label: "RUC",
    description: "8 or 9 digits RUC",
    exactDigits: "8 or 9 digits",
    pattern: /^([0-9]{6,8}-[0-9]{1}|[0-9]{7,9})$/i,
    placeholder: "e.g., 80012345-6"
  },
  "uruguay": {
    label: "RUT",
    description: "12 digits RUT",
    exactDigits: "12 digits",
    pattern: /^[0-9]{12}$/i,
    placeholder: "e.g., 211234560012 (12 digits)"
  },
  "panama": {
    label: "RUC",
    description: "8 to 14 characters RUC",
    exactDigits: "8 to 14 characters",
    pattern: /^[0-9A-Za-z\-]{8,14}$/i,
    placeholder: "e.g., 1551234-1-654321"
  },
  "costa rica": {
    label: "Cédula Jurídica",
    description: "10 digits Cédula Jurídica",
    exactDigits: "10 digits",
    pattern: /^([0-9]{10}|[0-9]{1}-[0-9]{3}-[0-9]{6})$/i,
    placeholder: "e.g., 3-101-123456"
  },
  "guatemala": {
    label: "NIT",
    description: "7 to 9 digits NIT",
    exactDigits: "7 to 9 digits",
    pattern: /^([0-9]{6,8}-[0-9Kk]|[0-9]{7,9})$/i,
    placeholder: "e.g., 1234567-8"
  },
  "dominican republic": {
    label: "RNC",
    description: "9 or 11 digits RNC",
    exactDigits: "9 or 11 digits",
    pattern: /^([0-9]{9}|[0-9]{11})$/i,
    placeholder: "e.g., 101123456"
  },
  "honduras": {
    label: "RTN",
    description: "14 digits RTN",
    exactDigits: "14 digits",
    pattern: /^[0-9]{14}$/i,
    placeholder: "e.g., 08011990123456"
  },
  "el salvador": {
    label: "NIT",
    description: "14 digits NIT",
    exactDigits: "14 digits",
    pattern: /^([0-9]{14}|[0-9]{4}-[0-9]{6}-[0-9]{3}-[0-9]{1})$/i,
    placeholder: "e.g., 0614-150290-101-1"
  },
  "nicaragua": {
    label: "RUC",
    description: "14 characters RUC",
    exactDigits: "14 characters",
    pattern: /^[0-9]{13}[A-Za-z]$/i,
    placeholder: "e.g., J0310000123456"
  },
  "cuba": {
    label: "NIT",
    description: "11 digits NIT",
    exactDigits: "11 digits",
    pattern: /^[0-9]{11}$/i,
    placeholder: "e.g., 12345678901"
  },
  "haiti": {
    label: "NIF",
    description: "10 digits NIF",
    exactDigits: "10 digits",
    pattern: /^([0-9]{10}|[0-9]{3}-[0-9]{3}-[0-9]{3}-[0-9]{1})$/i,
    placeholder: "e.g., 001-234-567-8"
  },
  "jamaica": {
    label: "TRN",
    description: "9 digits TRN",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789 (9 digits)"
  },
  "trinidad and tobago": {
    label: "BIR No",
    description: "8 to 10 digits BIR No",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 12345678"
  },
  "bahamas": {
    label: "TIN",
    description: "8 to 10 digits TIN",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 10012345"
  },
  "barbados": {
    label: "TAMIS / TIN",
    description: "10 digits TAMIS / TIN",
    exactDigits: "10 digits",
    pattern: /^[0-9]{10}$/i,
    placeholder: "e.g., 1234567890"
  },
  "belize": {
    label: "TIN",
    description: "6 to 9 digits TIN",
    exactDigits: "6 to 9 digits",
    pattern: /^[0-9]{6,9}$/i,
    placeholder: "e.g., 123456"
  },
  "guyana": {
    label: "TIN",
    description: "9 digits TIN",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789"
  },
  "suriname": {
    label: "Fiscaal Nr",
    description: "7 to 9 digits Fiscaal Nr",
    exactDigits: "7 to 9 digits",
    pattern: /^[0-9]{7,9}$/i,
    placeholder: "e.g., 1234567"
  },
  "antigua and barbuda": {
    label: "ABST / TIN",
    description: "7 to 9 digits ABST / TIN",
    exactDigits: "7 to 9 digits",
    pattern: /^[0-9]{7,9}$/i,
    placeholder: "e.g., 1234567"
  },
  "saint lucia": {
    label: "TIN",
    description: "7 to 9 digits TIN",
    exactDigits: "7 to 9 digits",
    pattern: /^[0-9]{7,9}$/i,
    placeholder: "e.g., 1234567"
  },
  "grenada": {
    label: "TIN",
    description: "7 to 9 digits TIN",
    exactDigits: "7 to 9 digits",
    pattern: /^[0-9]{7,9}$/i,
    placeholder: "e.g., 1234567"
  },
  "saint vincent and the grenadines": {
    label: "TIN",
    description: "7 to 9 digits TIN",
    exactDigits: "7 to 9 digits",
    pattern: /^[0-9]{7,9}$/i,
    placeholder: "e.g., 1234567"
  },
  "saint kitts and nevis": {
    label: "TIN",
    description: "6 to 8 digits TIN",
    exactDigits: "6 to 8 digits",
    pattern: /^[0-9]{6,8}$/i,
    placeholder: "e.g., 123456"
  },
  "dominica": {
    label: "TIN",
    description: "6 to 8 digits TIN",
    exactDigits: "6 to 8 digits",
    pattern: /^[0-9]{6,8}$/i,
    placeholder: "e.g., 123456"
  },
  "south africa": {
    label: "VAT No",
    description: "10 digits VAT No",
    exactDigits: "10 digits",
    pattern: /^4[0-9]{9}$/i,
    placeholder: "e.g., 4123456789 (10 digits)"
  },
  "nigeria": {
    label: "TIN",
    description: "8 to 14 digits TIN",
    exactDigits: "8 to 14 digits",
    pattern: /^([0-9]{8,14}|[0-9]{8}-[0-9]{4})$/i,
    placeholder: "e.g., 12345678-0001"
  },
  "kenya": {
    label: "KRA PIN",
    description: "11 characters KRA PIN",
    exactDigits: "11 characters",
    pattern: /^[APap][0-9]{9}[A-Za-z]$/i,
    placeholder: "e.g., P051234567Z (11 chars)"
  },
  "ghana": {
    label: "TIN / Ghana Card",
    description: "10 to 15 characters TIN / Ghana Card",
    exactDigits: "10 to 15 characters",
    pattern: /^(GHA-)?[0-9A-Za-z\-]{10,15}$/i,
    placeholder: "e.g., GHA-123456789-0"
  },
  "morocco": {
    label: "ICE / IF",
    description: "8 or 15 digits ICE / IF",
    exactDigits: "8 or 15 digits",
    pattern: /^([0-9]{8}|[0-9]{15})$/i,
    placeholder: "e.g., 001234567000089"
  },
  "algeria": {
    label: "NIF",
    description: "15 or 20 digits NIF",
    exactDigits: "15 or 20 digits",
    pattern: /^[0-9]{15,20}$/i,
    placeholder: "e.g., 000116001234567"
  },
  "tunisia": {
    label: "Matricule Fiscal",
    description: "7 to 10 characters Matricule Fiscal",
    exactDigits: "7 to 10 characters",
    pattern: /^[0-9]{7,8}[A-Za-z]{1,2}[A-Za-z0-9]{3}$|^[0-9]{7,8}$/i,
    placeholder: "e.g., 1234567A/M/000"
  },
  "libya": {
    label: "TIN",
    description: "8 to 10 digits TIN",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 12345678"
  },
  "sudan": {
    label: "TIN",
    description: "9 or 10 digits TIN",
    exactDigits: "9 or 10 digits",
    pattern: /^[0-9]{9,10}$/i,
    placeholder: "e.g., 123456789"
  },
  "south sudan": {
    label: "TIN",
    description: "9 or 10 digits TIN",
    exactDigits: "9 or 10 digits",
    pattern: /^[0-9]{9,10}$/i,
    placeholder: "e.g., 123456789"
  },
  "ethiopia": {
    label: "TIN",
    description: "10 digits TIN",
    exactDigits: "10 digits",
    pattern: /^[0-9]{10}$/i,
    placeholder: "e.g., 0012345678 (10 digits)"
  },
  "tanzania": {
    label: "TIN",
    description: "9 digits TIN",
    exactDigits: "9 digits",
    pattern: /^([0-9]{9}|[0-9]{3}-[0-9]{3}-[0-9]{3})$/i,
    placeholder: "e.g., 123-456-789 (9 digits)"
  },
  "uganda": {
    label: "TIN",
    description: "10 digits TIN",
    exactDigits: "10 digits",
    pattern: /^[0-9]{10}$/i,
    placeholder: "e.g., 1000123456 (10 digits)"
  },
  "rwanda": {
    label: "TIN",
    description: "9 digits TIN",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789 (9 digits)"
  },
  "burundi": {
    label: "NIF",
    description: "10 digits NIF",
    exactDigits: "10 digits",
    pattern: /^[0-9]{10}$/i,
    placeholder: "e.g., 4000123456"
  },
  "angola": {
    label: "NIF",
    description: "10 digits NIF",
    exactDigits: "10 digits",
    pattern: /^[0-9]{10}$/i,
    placeholder: "e.g., 5000123456 (10 digits)"
  },
  "mozambique": {
    label: "NUIT",
    description: "9 digits NUIT",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 400123456 (9 digits)"
  },
  "zambia": {
    label: "TPIN",
    description: "10 digits TPIN",
    exactDigits: "10 digits",
    pattern: /^[0-9]{10}$/i,
    placeholder: "e.g., 1000123456 (10 digits)"
  },
  "zimbabwe": {
    label: "BP No / TIN",
    description: "8 to 10 digits BP No / TIN",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 20001234"
  },
  "botswana": {
    label: "TIN",
    description: "9 digits TIN",
    exactDigits: "9 digits",
    pattern: /^C?[0-9]{8,9}$/i,
    placeholder: "e.g., C12345678"
  },
  "namibia": {
    label: "TIN",
    description: "7 to 10 digits TIN",
    exactDigits: "7 to 10 digits",
    pattern: /^[0-9]{7,10}$/i,
    placeholder: "e.g., 1234567"
  },
  "mauritius": {
    label: "TAN / BRN",
    description: "8 digits TAN / BRN",
    exactDigits: "8 digits",
    pattern: /^[A-Za-z0-9]{8}$/i,
    placeholder: "e.g., C07012345"
  },
  "seychelles": {
    label: "NIN / TIN",
    description: "9 digits NIN / TIN",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789"
  },
  "madagascar": {
    label: "NIF",
    description: "10 digits NIF",
    exactDigits: "10 digits",
    pattern: /^[0-9]{10}$/i,
    placeholder: "e.g., 1000123456"
  },
  "malawi": {
    label: "TPIN",
    description: "8 digits TPIN",
    exactDigits: "8 digits",
    pattern: /^[0-9]{8}$/i,
    placeholder: "e.g., 12345678"
  },
  "senegal": {
    label: "NINEA",
    description: "9 digits NINEA",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789"
  },
  "ivory coast": {
    label: "CC / NCC",
    description: "7 to 9 characters CC / NCC",
    exactDigits: "7 to 9 characters",
    pattern: /^[0-9]{7}[A-Za-z]$|^[0-9]{8,9}$/i,
    placeholder: "e.g., 1234567A"
  },
  "cameroon": {
    label: "NIU",
    description: "14 characters NIU",
    exactDigits: "14 characters",
    pattern: /^[A-Za-z0-9]{14}$/i,
    placeholder: "e.g., M012345678901A"
  },
  "congo (republic)": {
    label: "NIU",
    description: "10 to 12 digits NIU",
    exactDigits: "10 to 12 digits",
    pattern: /^[0-9]{10,12}$/i,
    placeholder: "e.g., 1234567890"
  },
  "congo (drc)": {
    label: "NIF",
    description: "10 to 12 characters NIF",
    exactDigits: "10 to 12 characters",
    pattern: /^[A-Za-z0-9\-]{10,12}$/i,
    placeholder: "e.g., A1234567B"
  },
  "gabon": {
    label: "NIF",
    description: "8 to 10 digits NIF",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 12345678"
  },
  "guinea": {
    label: "NIF",
    description: "9 digits NIF",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789"
  },
  "mali": {
    label: "NIF",
    description: "9 digits NIF",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789"
  },
  "burkina faso": {
    label: "IFU",
    description: "8 digits IFU",
    exactDigits: "8 digits",
    pattern: /^[0-9]{8}[A-Za-z]?$/i,
    placeholder: "e.g., 00012345A"
  },
  "niger": {
    label: "NIF",
    description: "8 to 10 digits NIF",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 12345678"
  },
  "benin": {
    label: "IFU",
    description: "13 digits IFU",
    exactDigits: "13 digits",
    pattern: /^[0-9]{13}$/i,
    placeholder: "e.g., 3201234567890"
  },
  "togo": {
    label: "NIF",
    description: "9 to 11 digits NIF",
    exactDigits: "9 to 11 digits",
    pattern: /^[0-9]{9,11}$/i,
    placeholder: "e.g., 1000123456"
  },
  "sierra leone": {
    label: "TIN",
    description: "9 or 10 digits TIN",
    exactDigits: "9 or 10 digits",
    pattern: /^[0-9]{9,10}$/i,
    placeholder: "e.g., 100123456"
  },
  "liberia": {
    label: "TIN",
    description: "9 or 10 digits TIN",
    exactDigits: "9 or 10 digits",
    pattern: /^[0-9]{9,10}$/i,
    placeholder: "e.g., 100123456"
  },
  "somalia": {
    label: "TIN",
    description: "8 to 10 digits TIN",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 12345678"
  },
  "djibouti": {
    label: "NIF",
    description: "8 to 10 digits NIF",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 12345678"
  },
  "eritrea": {
    label: "TIN",
    description: "8 to 10 digits TIN",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 12345678"
  },
  "chad": {
    label: "NIF",
    description: "8 to 10 digits NIF",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 12345678"
  },
  "central african republic": {
    label: "NIF",
    description: "8 to 10 digits NIF",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 12345678"
  },
  "mauritania": {
    label: "NIF",
    description: "8 digits NIF",
    exactDigits: "8 digits",
    pattern: /^[0-9]{8}$/i,
    placeholder: "e.g., 12345678"
  },
  "gambia": {
    label: "TIN",
    description: "9 digits TIN",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789"
  },
  "guinea-bissau": {
    label: "NIF",
    description: "9 digits NIF",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789"
  },
  "cape verde": {
    label: "NIF",
    description: "9 digits NIF",
    exactDigits: "9 digits",
    pattern: /^[0-9]{9}$/i,
    placeholder: "e.g., 123456789"
  },
  "comoros": {
    label: "NIF",
    description: "7 to 9 digits NIF",
    exactDigits: "7 to 9 digits",
    pattern: /^[0-9]{7,9}$/i,
    placeholder: "e.g., 1234567"
  },
  "sao tome and principe": {
    label: "NIF",
    description: "7 to 9 digits NIF",
    exactDigits: "7 to 9 digits",
    pattern: /^[0-9]{7,9}$/i,
    placeholder: "e.g., 1234567"
  },
  "equatorial guinea": {
    label: "NIF",
    description: "8 to 10 digits NIF",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 12345678"
  },
  "lesotho": {
    label: "TIN",
    description: "7 to 9 digits TIN",
    exactDigits: "7 to 9 digits",
    pattern: /^[0-9]{7,9}$/i,
    placeholder: "e.g., 1234567"
  },
  "eswatini": {
    label: "TIN",
    description: "8 to 10 digits TIN",
    exactDigits: "8 to 10 digits",
    pattern: /^[0-9]{8,10}$/i,
    placeholder: "e.g., 12345678"
  },
};

export const getTaxRuleForCountry = (countryName) => {
  if (!countryName) return null;
  const key = countryName.trim().toLowerCase();
  return COMPREHENSIVE_TAX_RULES[key] || null;
};

export const validateTaxRegistrationNo = (taxNo, countryName) => {
  if (!taxNo || !taxNo.trim()) return { isValid: true, error: "" };
  const cleaned = taxNo.trim();
  const rule = getTaxRuleForCountry(countryName);
  
  if (!rule) {
    if (cleaned.length < 3 || cleaned.length > 30) {
      return { 
        isValid: false, 
        error: "Tax registration number must be between 3 and 30 characters." 
      };
    }
    return { isValid: true, error: "" };
  }

  // Country-specific validation
  if (rule.pattern && !rule.pattern.test(cleaned)) {
    return {
      isValid: false,
      error: `Invalid ${rule.label} for ${countryName}. Expected ${rule.exactDigits} (${rule.description}).`
    };
  }

  return { isValid: true, error: "" };
};
