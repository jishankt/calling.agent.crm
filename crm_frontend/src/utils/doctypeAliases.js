// src/utils/doctypeAliases.js

let aliasMap = {};

/**
 * Update the global alias map.
 */
export const setDoctypeAliases = (aliases) => {
    if (aliases) {
        aliasMap = { ...aliases };
        localStorage.setItem("doctypeAliases", JSON.stringify(aliasMap));
    }
};

/**
 * Get the translated alias for a given DocType name.
 * If no alias is found, returns the original name.
 */
export const getDoctypeAlias = (realName) => {
    // Attempt to load from memory first
    if (aliasMap[realName]) {
        return aliasMap[realName];
    }
    
    // Fallback to localStorage if memory is cleared (e.g. page refresh before fetch completes)
    try {
        const stored = localStorage.getItem("doctypeAliases");
        if (stored) {
            const parsed = JSON.parse(stored);
            aliasMap = parsed;
            return parsed[realName] || realName;
        }
    } catch (e) {
        console.error("Error reading doctypeAliases from localStorage", e);
    }
    
    return realName;
};

/**
 * Pluralize a word using common English rules.
 * Handles: y→ies, s/sh/ch/x/z→es, otherwise +s
 * 
 * Usage: pluralize(getDoctypeAlias('Opportunity')) → "Opportunities"
 *        pluralize(getDoctypeAlias('Sales Order')) → "Sales Orders"
 */
export const pluralize = (word) => {
    if (!word) return word;
    
    // Words that are already plural or irregular (add more as needed)
    const irregulars = {
        'person': 'people',
        'man': 'men',
        'woman': 'women',
        'child': 'children',
        'tooth': 'teeth',
        'foot': 'feet',
        'mouse': 'mice',
        'goose': 'geese',
    };
    
    const lower = word.toLowerCase();
    if (irregulars[lower]) {
        // Preserve casing of first letter
        return word.charAt(0).toUpperCase() + irregulars[lower].slice(1);
    }
    
    // For multi-word phrases (e.g. "Sales Order"), pluralize the last word only
    const words = word.split(' ');
    if (words.length > 1) {
        const lastWord = words[words.length - 1];
        const pluralLast = pluralizeSingleWord(lastWord);
        return [...words.slice(0, -1), pluralLast].join(' ');
    }
    
    return pluralizeSingleWord(word);
};

const pluralizeSingleWord = (word) => {
    if (!word) return word;
    const lower = word.toLowerCase();
    
    // Ends in consonant + y → replace y with ies (e.g. Opportunity → Opportunities)
    if (/[^aeiou]y$/i.test(word)) {
        return word.slice(0, -1) + 'ies';
    }
    // Ends in s, sh, ch, x, z → add es (e.g. Match → Matches)
    if (/(s|sh|ch|x|z)$/i.test(word)) {
        return word + 'es';
    }
    // Default: add s
    return word + 's';
};
