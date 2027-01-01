// Old links used the project root for every Bulk view. Replace the current
// history entry so Back doesn't bounce through the portal a second time.
function legacyBulkURL(href) {
  const current = new URL(href);
  if (!/^#(?:fig-(?:10\.\d+\/[^\s]+|[^/]+)|templates(?:\/[^/]+)?|pairs(?:\/[^/]+)?|design|studio)$/.test(current.hash)) return null;
  const bulk = new URL('bulk.html', current);
  bulk.search = current.search;
  bulk.hash = current.hash;
  return bulk.href;
}
function routeBulkLink() {
  const destination = legacyBulkURL(location.href);
  if (destination) location.replace(destination);
}
routeBulkLink();
addEventListener('hashchange', routeBulkLink);
