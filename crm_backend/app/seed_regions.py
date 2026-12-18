# app/seed_regions.py
"""
Idempotent, transaction-safe seeder for the seven standard geographical regions
in public.regions and their country memberships in public.region_countries.
"""

from typing import Dict, List
from sqlalchemy import text
from app.database import engine

# Derived from LeadSettings.jsx REGION_COUNTRIES with approved corrections:
# - South Koready -> South Korea
# - North Koready -> North Korea
# - Czechia -> Czech Republic
# - Eritready -> Eritrea
# - Cabody Verde -> Cape Verde
# - C—te d'Ivoire -> Ivory Coast
# - Ambiguous "Congo" and missing "Eswatini" are intentionally excluded.
STANDARD_REGION_COUNTRIES: Dict[str, List[str]] = {
    "Middle East": [
        "United Arab Emirates",
        "Saudi Arabia",
        "Qatar",
        "Oman",
        "Bahrain",
        "Kuwait",
        "Jordan",
        "Lebanon",
        "Israel",
        "Palestine",
        "Yemen",
        "Iraq",
        "Syria",
        "Iran",
        "Turkey",
        "Cyprus",
    ],
    "Asia": [
        "India",
        "China",
        "Japan",
        "South Korea",
        "North Korea",
        "Indonesia",
        "Malaysia",
        "Singapore",
        "Thailand",
        "Vietnam",
        "Philippines",
        "Pakistan",
        "Bangladesh",
        "Sri Lanka",
        "Afghanistan",
        "Nepal",
        "Bhutan",
        "Maldives",
        "Myanmar",
        "Cambodia",
        "Laos",
        "Brunei",
        "Mongolia",
        "Taiwan",
        "Kazakhstan",
        "Uzbekistan",
        "Turkmenistan",
        "Kyrgyzstan",
        "Tajikistan",
    ],
    "Europe": [
        "United Kingdom",
        "Germany",
        "France",
        "Italy",
        "Spain",
        "Netherlands",
        "Belgium",
        "Switzerland",
        "Sweden",
        "Norway",
        "Denmark",
        "Finland",
        "Poland",
        "Austria",
        "Ireland",
        "Andorra",
        "Russia",
        "Ukraine",
        "Belarus",
        "Romania",
        "Bulgaria",
        "Greece",
        "Portugal",
        "Hungary",
        "Czech Republic",
        "Serbia",
        "Croatia",
        "Bosnia and Herzegovina",
        "Slovakia",
        "Moldova",
        "Albania",
        "Lithuania",
        "Slovenia",
        "Latvia",
        "Estonia",
        "Montenegro",
        "Luxembourg",
        "Malta",
        "Iceland",
        "Monaco",
        "Liechtenstein",
        "San Marino",
        "Vatican City",
        "Kosovo",
        "North Macedonia",
    ],
    "North America": [
        "United States",
        "Canada",
        "Mexico",
        "Guatemala",
        "Cuba",
        "Haiti",
        "Dominican Republic",
        "Honduras",
        "Nicaragua",
        "El Salvador",
        "Costa Rica",
        "Panama",
        "Jamaica",
        "Trinidad and Tobago",
        "Bahamas",
        "Belize",
        "Barbados",
        "Saint Lucia",
        "Grenada",
        "Saint Vincent and the Grenadines",
        "Antigua and Barbuda",
        "Dominica",
        "Saint Kitts and Nevis",
    ],
    "South America": [
        "Brazil",
        "Argentina",
        "Colombia",
        "Chile",
        "Peru",
        "Venezuela",
        "Ecuador",
        "Bolivia",
        "Paraguay",
        "Uruguay",
        "Guyana",
        "Suriname",
    ],
    "Africa": [
        "Nigeria",
        "South Africa",
        "Egypt",
        "Kenya",
        "Ethiopia",
        "Morocco",
        "Ghana",
        "Uganda",
        "Algeria",
        "Sudan",
        "Tanzania",
        "Angola",
        "Mozambique",
        "Madagascar",
        "Cameroon",
        "Niger",
        "Burkina Faso",
        "Mali",
        "Malawi",
        "Zambia",
        "Senegal",
        "Chad",
        "Somalia",
        "Zimbabwe",
        "Guinea",
        "Rwanda",
        "Benin",
        "Burundi",
        "Tunisia",
        "South Sudan",
        "Togo",
        "Sierra Leone",
        "Libya",
        "Liberia",
        "Central African Republic",
        "Mauritania",
        "Namibia",
        "Gambia",
        "Botswana",
        "Gabon",
        "Lesotho",
        "Guinea-Bissau",
        "Equatorial Guinea",
        "Mauritius",
        "Djibouti",
        "Comoros",
        "Cape Verde",
        "Sao Tome and Principe",
        "Seychelles",
        "Ivory Coast",
        "Eritrea",
    ],
    "Oceania": [
        "Australia",
        "New Zealand",
        "Fiji",
        "Papua New Guinea",
        "Solomon Islands",
        "Vanuatu",
        "Samoa",
        "Kiribati",
        "Tonga",
        "Micronesia",
        "Palau",
        "Marshall Islands",
        "Tuvalu",
        "Nauru",
    ],
}


def seed_standard_regions() -> dict:
    """
    Seed the seven standard regions and their CountryMaster associations inside a
    single atomic transaction. Fails and rolls back if any expected country is
    missing from public.country_master.
    """
    report = {
        "regions_inserted": 0,
        "associations_inserted": 0,
        "region_counts": {},
        "unresolved_countries": [],
    }

    with engine.begin() as conn:
        cm_rows = conn.execute(
            text("SELECT id, country_name FROM public.country_master")
        ).fetchall()
        country_by_lower = {
            str(name).strip().lower(): cid for cid, name in cm_rows if name
        }

        # Validate every expected country before inserting anything
        unresolved = []
        resolved_map: Dict[str, List[int]] = {}
        for region_name, country_names in STANDARD_REGION_COUNTRIES.items():
            ids: List[int] = []
            for cname in country_names:
                cid = country_by_lower.get(cname.strip().lower())
                if cid is None:
                    unresolved.append((region_name, cname))
                else:
                    ids.append(cid)
            resolved_map[region_name] = ids

        if unresolved:
            report["unresolved_countries"] = unresolved
            raise RuntimeError(
                f"Aborting region seed; unresolved countries in public.country_master: {unresolved}"
            )

        for region_name, country_ids in resolved_map.items():
            ins_reg = conn.execute(
                text(
                    "INSERT INTO public.regions (region_name, is_active) "
                    "VALUES (:rname, TRUE) "
                    "ON CONFLICT (region_name) DO NOTHING"
                ),
                {"rname": region_name},
            )
            if ins_reg.rowcount:
                report["regions_inserted"] += ins_reg.rowcount

            region_id = conn.execute(
                text("SELECT id FROM public.regions WHERE region_name = :rname LIMIT 1"),
                {"rname": region_name},
            ).scalar()

            for cid in country_ids:
                ins_rc = conn.execute(
                    text(
                        "INSERT INTO public.region_countries (region_id, country_id, is_active) "
                        "VALUES (:rid, :cid, TRUE) "
                        "ON CONFLICT (region_id, country_id) DO NOTHING"
                    ),
                    {"rid": region_id, "cid": cid},
                )
                if ins_rc.rowcount:
                    report["associations_inserted"] += ins_rc.rowcount

            total_cnt = conn.execute(
                text("SELECT COUNT(*) FROM public.region_countries WHERE region_id = :rid"),
                {"rid": region_id},
            ).scalar()
            report["region_counts"][region_name] = {
                "region_id": region_id,
                "count": total_cnt,
            }

    return report


if __name__ == "__main__":
    result = seed_standard_regions()
    print("Seed result:", result)
