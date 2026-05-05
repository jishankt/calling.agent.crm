import sys
import os

# Add the app directory to sys.path to import models
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))

from app.database import SessionLocal, engine
from app.models import CurrencyMaster, Base

# Comprehensive list of world currencies
# Fields: currency_name, enabled, fraction, fraction_units, smallest_fraction_value,
#         symbol, symbol_on_right, number_format
CURRENCIES = [
    # (currency_name, enabled, fraction, fraction_units, smallest_fraction_value, symbol, symbol_on_right, number_format)
    ("Afghan Afghani",       True,  "Pul",        100,  0.01,   "؋",   False, "#,###.##"),
    ("Albanian Lek",         True,  "Qindarkë",   100,  0.01,   "L",   True,  "#.###,##"),
    ("Algerian Dinar",       True,  "Santeem",     100,  0.01,   "دج",  True,  "#.###,##"),
    ("Angolan Kwanza",       True,  "Cêntimo",    100,  0.01,   "Kz",  True,  "#.###,##"),
    ("Argentine Peso",       True,  "Centavo",    100,  0.01,   "$",   False, "#.###,##"),
    ("Armenian Dram",        True,  "Luma",       100,  0.01,   "֏",   True,  "#.###,##"),
    ("Australian Dollar",    True,  "Cent",       100,  0.01,   "$",   False, "#,###.##"),
    ("Azerbaijani Manat",    True,  "Qəpik",      100,  0.01,   "₼",   False, "#.###,##"),
    ("Bahamian Dollar",      True,  "Cent",       100,  0.01,   "$",   False, "#,###.##"),
    ("Bahraini Dinar",       True,  "Fils",      1000,  0.001,  "BD",  False, "#,###.###"),
    ("Bangladeshi Taka",     True,  "Paisa",      100,  0.01,   "৳",   False, "#,##,###.##"),
    ("Barbadian Dollar",     True,  "Cent",       100,  0.01,   "$",   False, "#,###.##"),
    ("Belarusian Ruble",     True,  "Kopek",      100,  0.01,   "Br",  True,  "#.###,##"),
    ("Belize Dollar",        True,  "Cent",       100,  0.01,   "BZ$", False, "#,###.##"),
    ("Bermudian Dollar",     True,  "Cent",       100,  0.01,   "$",   False, "#,###.##"),
    ("Bhutanese Ngultrum",   True,  "Chetrum",    100,  0.01,   "Nu",  False, "#,###.##"),
    ("Bolivian Boliviano",   True,  "Centavo",    100,  0.01,   "Bs.", False, "#,###.##"),
    ("Bosnia Convertible Mark", True, "Fening",   100,  0.01,   "KM",  True,  "#.###,##"),
    ("Botswana Pula",        True,  "Thebe",      100,  0.01,   "P",   False, "#,###.##"),
    ("Brazilian Real",       True,  "Centavo",    100,  0.01,   "R$",  False, "#.###,##"),
    ("British Pound",        True,  "Penny",      100,  0.01,   "£",   False, "#,###.##"),
    ("Brunei Dollar",        True,  "Sen",        100,  0.01,   "$",   False, "#,###.##"),
    ("Bulgarian Lev",        True,  "Stotinka",   100,  0.01,   "лв",  True,  "#.###,##"),
    ("Burundian Franc",      True,  "Centime",    100,  0.01,   "Fr",  False, "#.###"),
    ("Cambodian Riel",       True,  "Sen",        100,  0.01,   "៛",   True,  "#.###,##"),
    ("Canadian Dollar",      True,  "Cent",       100,  0.01,   "$",   False, "#,###.##"),
    ("Cape Verdean Escudo",  True,  "Centavo",    100,  0.01,   "$",   True,  "#.###,##"),
    ("Cayman Islands Dollar",True,  "Cent",       100,  0.01,   "$",   False, "#,###.##"),
    ("Central African CFA Franc", True, "Centime", 100, 0.01,  "Fr",  False, "#.###"),
    ("Chilean Peso",         True,  "Centavo",    100,  1.00,   "$",   False, "#.###"),
    ("Chinese Yuan",         True,  "Fen",        100,  0.01,   "¥",   False, "#,###.##"),
    ("Colombian Peso",       True,  "Centavo",    100,  0.01,   "$",   False, "#.###,##"),
    ("Comorian Franc",       True,  "Centime",    100,  0.01,   "Fr",  False, "#.###"),
    ("Congolese Franc",      True,  "Centime",    100,  0.01,   "Fr",  False, "#.###,##"),
    ("Costa Rican Colon",    True,  "Céntimo",    100,  0.01,   "₡",   False, "#.###,##"),
    ("Croatian Kuna",        False, "Lipa",       100,  0.01,   "kn",  True,  "#.###,##"),
    ("Cuban Peso",           True,  "Centavo",    100,  0.01,   "$",   False, "#,###.##"),
    ("Czech Koruna",         True,  "Haléř",      100,  0.01,   "Kč",  True,  "#.###,##"),
    ("Danish Krone",         True,  "Øre",        100,  0.01,   "kr",  True,  "#.###,##"),
    ("Djiboutian Franc",     True,  "Centime",    100,  0.01,   "Fr",  False, "#.###"),
    ("Dominican Peso",       True,  "Centavo",    100,  0.01,   "$",   False, "#,###.##"),
    ("East Caribbean Dollar",True,  "Cent",       100,  0.01,   "$",   False, "#,###.##"),
    ("Egyptian Pound",       True,  "Piastre",    100,  0.01,   "E£",  False, "#,###.##"),
    ("Eritrean Nakfa",       True,  "Cent",       100,  0.01,   "Nfk", False, "#,###.##"),
    ("Ethiopian Birr",       True,  "Santim",     100,  0.01,   "Br",  False, "#,###.##"),
    ("Euro",                 True,  "Cent",       100,  0.01,   "€",   True,  "#.###,##"),
    ("Falkland Islands Pound",True, "Penny",      100,  0.01,   "£",   False, "#,###.##"),
    ("Fiji Dollar",          True,  "Cent",       100,  0.01,   "$",   False, "#,###.##"),
    ("Gambian Dalasi",       True,  "Butut",      100,  0.01,   "D",   False, "#,###.##"),
    ("Georgian Lari",        True,  "Tetri",      100,  0.01,   "₾",   False, "#.###,##"),
    ("Ghanaian Cedi",        True,  "Pesewa",     100,  0.01,   "GH₵", False, "#,###.##"),
    ("Gibraltar Pound",      True,  "Penny",      100,  0.01,   "£",   False, "#,###.##"),
    ("Guatemalan Quetzal",   True,  "Centavo",    100,  0.01,   "Q",   False, "#,###.##"),
    ("Guinean Franc",        True,  "Centime",    100,  0.01,   "Fr",  False, "#.###"),
    ("Guyanese Dollar",      True,  "Cent",       100,  0.01,   "$",   False, "#,###.##"),
    ("Haitian Gourde",       True,  "Centime",    100,  0.01,   "G",   False, "#,###.##"),
    ("Honduran Lempira",     True,  "Centavo",    100,  0.01,   "L",   False, "#,###.##"),
    ("Hong Kong Dollar",     True,  "Cent",       100,  0.01,   "HK$", False, "#,###.##"),
    ("Hungarian Forint",     True,  "Fillér",     100,  0.01,   "Ft",  True,  "#.###,##"),
    ("Icelandic Krona",      True,  "Eyrir",      100,  1.00,   "kr",  True,  "#.###"),
    ("Indian Rupee",         True,  "Paisa",      100,  0.01,   "₹",   False, "#,##,###.##"),
    ("Indonesian Rupiah",    True,  "Sen",        100,  1.00,   "Rp",  False, "#.###"),
    ("Iranian Rial",         True,  "Dinar",     100,  10.00,   "﷼",   True,  "#.###"),
    ("Iraqi Dinar",          True,  "Fils",      1000,  0.25,   "ع.د", True,  "#.###"),
    ("Israeli New Shekel",   True,  "Agora",      100,  0.01,   "₪",   False, "#,###.##"),
    ("Jamaican Dollar",      True,  "Cent",       100,  0.01,   "J$",  False, "#,###.##"),
    ("Japanese Yen",         True,  "Sen",        100,  1.00,   "¥",   False, "#,###"),
    ("Jordanian Dinar",      True,  "Fils",      1000,  0.001,  "JD",  False, "#,###.###"),
    ("Kazakhstani Tenge",    True,  "Tıyn",       100,  0.01,   "₸",   True,  "#.###,##"),
    ("Kenyan Shilling",      True,  "Cent",       100,  0.01,   "KSh", False, "#,###.##"),
    ("Kuwaiti Dinar",        True,  "Fils",      1000,  0.001,  "KD",  False, "#,###.###"),
    ("Kyrgyzstani Som",      True,  "Tyiyn",      100,  0.01,   "с",   True,  "#.###,##"),
    ("Lao Kip",              True,  "Att",        100,  0.01,   "₭",   True,  "#.###,##"),
    ("Lebanese Pound",       True,  "Piastre",    100,  0.01,   "L£",  False, "#.###"),
    ("Lesotho Loti",         True,  "Sente",      100,  0.01,   "L",   False, "#,###.##"),
    ("Liberian Dollar",      True,  "Cent",       100,  0.01,   "$",   False, "#,###.##"),
    ("Libyan Dinar",         True,  "Dirham",    1000,  0.001,  "ل.د", True,  "#.###,###"),
    ("Macanese Pataca",      True,  "Avo",        100,  0.01,   "P",   True,  "#,###.##"),
    ("Malagasy Ariary",      True,  "Iraimbilanja", 5,  1.00,   "Ar",  False, "#.###"),
    ("Malawian Kwacha",      True,  "Tambala",    100,  0.01,   "MK",  False, "#,###.##"),
    ("Malaysian Ringgit",    True,  "Sen",        100,  0.01,   "RM",  False, "#,###.##"),
    ("Maldivian Rufiyaa",    True,  "Laari",      100,  0.01,   "Rf",  True,  "#,###.##"),
    ("Mauritanian Ouguiya",  True,  "Khoum",        5,  0.20,   "UM",  False, "#.###"),
    ("Mauritian Rupee",      True,  "Cent",       100,  0.01,   "₨",   False, "#,###.##"),
    ("Mexican Peso",         True,  "Centavo",    100,  0.01,   "$",   False, "#,###.##"),
    ("Moldovan Leu",         True,  "Ban",        100,  0.01,   "L",   True,  "#.###,##"),
    ("Mongolian Tögrög",     True,  "Möngö",      100,  0.01,   "₮",   False, "#.###,##"),
    ("Moroccan Dirham",      True,  "Centime",    100,  0.01,   "MAD", False, "#.###,##"),
    ("Mozambican Metical",   True,  "Centavo",    100,  0.01,   "MT",  True,  "#.###,##"),
    ("Myanmar Kyat",         True,  "Pya",        100,  0.01,   "K",   True,  "#.###"),
    ("Namibian Dollar",      True,  "Cent",       100,  0.01,   "$",   False, "#,###.##"),
    ("Nepalese Rupee",       True,  "Paisa",      100,  0.01,   "₨",   False, "#,##,###.##"),
    ("Netherlands Antillean Guilder", True, "Cent", 100, 0.01,  "ƒ",   False, "#.###,##"),
    ("New Taiwan Dollar",    True,  "Cent",       100,  0.01,   "NT$", False, "#,###.##"),
    ("New Zealand Dollar",   True,  "Cent",       100,  0.01,   "$",   False, "#,###.##"),
    ("Nicaraguan Córdoba",   True,  "Centavo",    100,  0.01,   "C$",  False, "#,###.##"),
    ("Nigerian Naira",       True,  "Kobo",       100,  0.01,   "₦",   False, "#,###.##"),
    ("North Korean Won",     True,  "Chon",       100,  0.01,   "₩",   False, "#,###.##"),
    ("Norwegian Krone",      True,  "Øre",        100,  0.01,   "kr",  True,  "#.###,##"),
    ("Omani Rial",           True,  "Baisa",     1000,  0.001,  "ر.ع.",True,  "#,###.###"),
    ("Pakistani Rupee",      True,  "Paisa",      100,  0.01,   "₨",   False, "#,###.##"),
    ("Panamanian Balboa",    True,  "Centesimo",  100,  0.01,   "B/.", False, "#,###.##"),
    ("Papua New Guinean Kina", True, "Toea",      100,  0.01,   "K",   False, "#,###.##"),
    ("Paraguayan Guaraní",   True,  "Céntimo",    100,  1.00,   "₲",   False, "#.###"),
    ("Peruvian Sol",         True,  "Céntimo",    100,  0.01,   "S/",  False, "#,###.##"),
    ("Philippine Peso",      True,  "Sentimo",    100,  0.01,   "₱",   False, "#,###.##"),
    ("Polish Zloty",         True,  "Grosz",      100,  0.01,   "zł",  True,  "#.###,##"),
    ("Qatari Riyal",         True,  "Dirham",     100,  0.01,   "QR",  False, "#,###.##"),
    ("Romanian Leu",         True,  "Ban",        100,  0.01,   "lei", True,  "#.###,##"),
    ("Russian Ruble",        True,  "Kopek",      100,  0.01,   "₽",   True,  "#.###,##"),
    ("Rwandan Franc",        True,  "Centime",    100,  1.00,   "Fr",  False, "#.###"),
    ("Saint Helena Pound",   True,  "Penny",      100,  0.01,   "£",   False, "#,###.##"),
    ("Samoan Tala",          True,  "Sene",       100,  0.01,   "T",   False, "#,###.##"),
    ("Saudi Riyal",          True,  "Halala",     100,  0.01,   "SR",  False, "#,###.##"),
    ("Serbian Dinar",        True,  "Para",       100,  0.01,   "din", True,  "#.###,##"),
    ("Seychellois Rupee",    True,  "Cent",       100,  0.01,   "₨",   False, "#,###.##"),
    ("Sierra Leonean Leone",  True, "Cent",       100,  0.01,   "Le",  False, "#,###.##"),
    ("Singapore Dollar",     True,  "Cent",       100,  0.01,   "$",   False, "#,###.##"),
    ("Solomon Islands Dollar",True,  "Cent",      100,  0.01,   "$",   False, "#,###.##"),
    ("Somali Shilling",      True,  "Senti",      100,  0.01,   "Sh",  False, "#,###.##"),
    ("South African Rand",   True,  "Cent",       100,  0.01,   "R",   False, "#,###.##"),
    ("South Korean Won",     True,  "Jeon",       100,  1.00,   "₩",   False, "#,###"),
    ("South Sudanese Pound", True,  "Piastre",    100,  0.01,   "£",   False, "#,###.##"),
    ("Sri Lankan Rupee",     True,  "Cent",       100,  0.01,   "₨",   False, "#,###.##"),
    ("Sudanese Pound",       True,  "Piastre",    100,  0.01,   "£SD", False, "#,###.##"),
    ("Surinamese Dollar",    True,  "Cent",       100,  0.01,   "$",   False, "#,###.##"),
    ("Swazi Lilangeni",      True,  "Cent",       100,  0.01,   "L",   False, "#,###.##"),
    ("Swedish Krona",        True,  "Öre",        100,  0.01,   "kr",  True,  "#.###,##"),
    ("Swiss Franc",          True,  "Rappen",     100,  0.05,   "Fr",  True,  "#.###,##"),
    ("Syrian Pound",         True,  "Piastre",    100,  0.01,   "£",   False, "#.###,##"),
    ("Tajikistani Somoni",   True,  "Diram",      100,  0.01,   "SM",  True,  "#.###,##"),
    ("Tanzanian Shilling",   True,  "Cent",       100,  0.01,   "Sh",  False, "#,###.##"),
    ("Thai Baht",            True,  "Satang",     100,  0.01,   "฿",   False, "#,###.##"),
    ("Tongan Paʻanga",       True,  "Seniti",     100,  0.01,   "T$",  False, "#,###.##"),
    ("Trinidad and Tobago Dollar", True, "Cent",  100,  0.01,   "TT$", False, "#,###.##"),
    ("Tunisian Dinar",       True,  "Millime",   1000,  0.001,  "DT",  False, "#.###,###"),
    ("Turkish Lira",         True,  "Kuruş",      100,  0.01,   "₺",   False, "#.###,##"),
    ("Turkmenistani Manat",  True,  "Teňňe",      100,  0.01,   "T",   True,  "#.###,##"),
    ("UAE Dirham",           True,  "Fils",       100,  0.01,   "AED", False, "#,###.##"),
    ("Ugandan Shilling",     True,  "Cent",       100,  1.00,   "Sh",  False, "#,###"),
    ("Ukrainian Hryvnia",    True,  "Kopiyka",    100,  0.01,   "₴",   True,  "#.###,##"),
    ("United States Dollar", True,  "Cent",       100,  0.01,   "$",   False, "#,###.##"),
    ("Uruguayan Peso",       True,  "Centésimo",  100,  0.01,   "$",   False, "#.###,##"),
    ("Uzbekistani Som",      True,  "Tiyin",      100,  0.01,   "so'm",True,  "#.###,##"),
    ("Vanuatu Vatu",         True,  "None",         1,  1.00,   "VT",  True,  "#,###"),
    ("Venezuelan Bolívar",   True,  "Céntimo",    100,  0.01,   "Bs.D",False, "#.###,##"),
    ("Vietnamese Dong",      True,  "Xu",         100,  0.01,   "₫",   True,  "#.###"),
    ("West African CFA Franc",True, "Centime",    100,  0.01,   "Fr",  False, "#.###"),
    ("Yemeni Rial",          True,  "Fils",       100,  0.01,   "﷼",   True,  "#.###,##"),
    ("Zambian Kwacha",       True,  "Ngwee",      100,  0.01,   "ZK",  False, "#,###.##"),
    ("Zimbabwean Dollar",    True,  "Cent",       100,  0.01,   "$",   False, "#,###.##"),
]

def seed_currencies():
    db = SessionLocal()
    try:
        Base.metadata.create_all(bind=engine)

        added = 0
        skipped = 0

        print(f"Processing {len(CURRENCIES)} currencies...")
        for (name, enabled, fraction, fraction_units, smallest_fraction_value,
             symbol, symbol_on_right, number_format) in CURRENCIES:

            existing = db.query(CurrencyMaster).filter(
                CurrencyMaster.currency_name == name
            ).first()

            if existing:
                skipped += 1
                continue

            currency = CurrencyMaster(
                currency_name=name,
                enabled=enabled,
                fraction=fraction,
                fraction_units=fraction_units,
                smallest_fraction_value=smallest_fraction_value,
                symbol=symbol,
                symbol_on_right=symbol_on_right,
                number_format=number_format,
            )
            db.add(currency)
            added += 1

        db.commit()
        print(f"Done! Added: {added}, Skipped (already exist): {skipped}")

    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_currencies()
