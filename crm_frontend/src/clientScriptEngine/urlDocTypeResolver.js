import allDocTypesList from './all_doctypes.json';

/**
 * Auto-generated comprehensive route dictionary mapping across all 224 DocTypes.
 * Supports singular, plural, kebab-case, snake_case, and compressed formats.
 */
const dynamicRouteMap = {};

allDocTypesList.forEach(dt => {
  const lower = dt.toLowerCase().trim();
  const kebab = lower.replace(/\s+/g, '-');
  const snake = lower.replace(/\s+/g, '_');
  const compressed = lower.replace(/[\s-_]/g, '');

  let pluralKebab = kebab;
  if (kebab.endsWith('y') && !kebab.endsWith('ey')) pluralKebab = kebab.slice(0, -1) + 'ies';
  else if (!kebab.endsWith('s')) pluralKebab = kebab + 's';

  let pluralSnake = snake;
  if (snake.endsWith('y') && !snake.endsWith('ey')) pluralSnake = snake.slice(0, -1) + 'ies';
  else if (!snake.endsWith('s')) pluralSnake = snake + 's';

  dynamicRouteMap['/' + kebab] = dt;
  dynamicRouteMap['/' + pluralKebab] = dt;
  dynamicRouteMap['/' + snake] = dt;
  dynamicRouteMap['/' + pluralSnake] = dt;
  dynamicRouteMap['/' + compressed] = dt;
});

/**
 * Resolves the DocType name and view mode (Form/List) from the current browser URL.
 * Automatically covers all 224 DocTypes dynamically without hardcoding.
 */
export function resolveDocTypeFromPath(pathname) {
  if (!pathname || pathname === '/' || pathname === '/login' || pathname === '/dashboard') {
    return null;
  }

  // Decode URI component (handles URL-encoded %20 spaces) and normalize
  let clean = pathname.toLowerCase();
  try {
    clean = decodeURIComponent(clean);
  } catch (e) {
    // ignore decode error
  }

  // 1. Dynamic / App Route: /app/:moduleName/:docType/:id
  const appMatch = clean.match(/^\/app\/[^/]+\/([^/]+)/);
  if (appMatch) {
    const rawDt = appMatch[1].replace(/[-_]/g, ' ');
    const isForm = clean.includes('/new') || clean.split('/').length > 4;
    return {
      doctype: capitalizeWords(rawDt),
      view: isForm ? 'Form' : 'List'
    };
  }

  // 2. Direct lookup in dynamic 224 DocTypes route map
  const sortedPrefixes = Object.keys(dynamicRouteMap).sort((a, b) => b.length - a.length);

  for (const routePrefix of sortedPrefixes) {
    if (
      clean === routePrefix ||
      clean.startsWith(`${routePrefix}/`) ||
      clean.startsWith(`${routePrefix}-`) ||
      clean.startsWith(`${routePrefix}_`)
    ) {
      const dt = dynamicRouteMap[routePrefix];
      const isForm = clean.includes('/new') || clean.includes('/edit/') || clean.includes('/create') || (clean.split('/').length >= 3 && !clean.endsWith('/list'));
      return {
        doctype: dt,
        view: isForm ? 'Form' : 'List'
      };
    }
  }

  // 3. Dynamic normalization for legacy compound paths (e.g., /leadlist, /create-supplier, /supplier-list)
  const segments = clean.split('/').filter(Boolean);
  if (segments.length > 0) {
    let slug = segments[0]
      .replace(/^create-/, '')
      .replace(/^new-/, '')
      .replace(/-list$/, '')
      .replace(/list$/, '');

    const normalizedPath = '/' + slug;
    if (dynamicRouteMap[normalizedPath]) {
      const isForm = clean.includes('/new') || clean.includes('/create') || clean.includes('/edit/') || segments.length > 1;
      return {
        doctype: dynamicRouteMap[normalizedPath],
        view: isForm ? 'Form' : 'List'
      };
    }

    if (slug.endsWith('ies')) slug = slug.slice(0, -3) + 'y';
    else if (slug.endsWith('s') && !slug.endsWith('ss')) slug = slug.slice(0, -1);

    const singularNormalizedPath = '/' + slug;
    if (dynamicRouteMap[singularNormalizedPath]) {
      const isForm = clean.includes('/new') || clean.includes('/create') || clean.includes('/edit/') || segments.length > 1;
      return {
        doctype: dynamicRouteMap[singularNormalizedPath],
        view: isForm ? 'Form' : 'List'
      };
    }

    const dt = capitalizeWords(slug.replace(/[-_]/g, ' '));
    const isForm = clean.includes('/new') || clean.includes('/edit/') || clean.includes('/create') || segments.length > 1;
    return {
      doctype: dt,
      view: isForm ? 'Form' : 'List'
    };
  }

  return null;
}

function capitalizeWords(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
