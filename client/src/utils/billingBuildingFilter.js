export const getFinanceEntity = (pathname) => {
  const entity = pathname.match(
    /\/finance-dashboard1?\/(mustaro|dempo|stc|dtc)(?:\/|$)/i,
  )?.[1]?.toLowerCase();
  if (entity === "mustaro" || entity === "stc") return "mustaro";
  if (entity === "dempo" || entity === "dtc") return "dempo";
  return null;
};

export const getBillingEntity = (pathname) => {
  if (!/\/billing\/client-invoicing(?:\/|$)/i.test(pathname)) return null;
  const entity = getFinanceEntity(pathname);
  // These categories retain the same complete dataset in Mustaro and overall.
  if (
    entity === "mustaro" &&
    /\/client-invoicing\/(virtual-office|alternate|workation)-revenue-invoicing(?:\/|$)/i.test(pathname)
  ) return null;
  return entity;
};

const sharedMustaroRevenue = new Set([
  "virtualOfficeRevenues",
  "alternateRevenues",
  "workationRevenues",
]);

export const filterFinanceRevenue = (revenue, entity) => {
  if (!entity) return revenue;
  return Object.fromEntries(
    Object.entries(revenue).map(([key, rows]) => [
      key,
      Array.isArray(rows) && !(entity === "mustaro" && sharedMustaroRevenue.has(key))
        ? filterBillingRows(rows, entity)
        : rows,
    ]),
  );
};

const buildingName = (value) =>
  typeof value === "string" ? value : value?.buildingName || "";

export const matchesBillingBuilding = (row, entity) => {
  if (!entity) return true;
  if (row.billingEntity === "mustaro" || row.billingEntity === "dempo") {
    return row.billingEntity === entity;
  }
  const client = row.client && typeof row.client === "object" ? row.client : {};
  const name = [
    row.buildingName, buildingName(row.building),
    buildingName(row.location), buildingName(row.asset?.building),
    buildingName(row.asset?.location), row.asset?.buildingName,
    buildingName(row.bookedRoom), buildingName(row.meetingRoom),
    buildingName(row.location?.building),
    buildingName(row.bookedRoom?.location),
    buildingName(row.bookedRoom?.location?.building),
    buildingName(row.unit?.building), client.buildingName,
    buildingName(client.building), buildingName(client.unit?.building),
    ...(Array.isArray(row.externalVisits)
      ? row.externalVisits.flatMap((visit) => [
          buildingName(visit?.building),
          buildingName(visit?.location),
          buildingName(visit?.location?.building),
          buildingName(visit?.unit?.building),
        ])
      : []),
  ].filter(Boolean).join(" ").toLowerCase();
  const suntech = /\bsunte(?:ch|ck)\b/.test(name);
  const dempo = /\bdempo\b/.test(name);
  // Missing building information defaults to Mustaro/Sunteck. Dempo is only
  // included when the saved building explicitly identifies Dempo.
  if (!suntech && !dempo) return entity === "mustaro";
  return entity === "mustaro" ? suntech && !dempo : dempo && !suntech;
};

export const filterBillingRows = (rows, entity) => {
  if (!entity) return rows;
  return rows.flatMap((row) => {
    const field = Array.isArray(row.clients) ? "clients"
      : Array.isArray(row.revenue) ? "revenue"
      : Array.isArray(row.units) ? "units" : null;
    if (!field) return matchesBillingBuilding(row, entity) ? [row] : [];
    const children = row[field].filter((item) => matchesBillingBuilding(item, entity));
    if (!children.length) return [];
    const result = { ...row, [field]: children };
    if (field === "clients") {
      result.totalRevenue = children.reduce((sum, item) => sum + (Number(item.revenue) || 0), 0);
    } else if ("actual" in row) {
      result.actual = children.reduce((sum, item) => sum + (Number(item.taxable) || 0), 0);
    } else if ("taxable" in row) {
      result.taxable = children.reduce((sum, item) => sum + (Number(item.taxableAmount) || 0), 0);
    }
    return [result];
  });
};

export const filterBudgetRowsByEntity = (rows, entity, units = []) => {
  if (!entity) return rows || [];
  const unitMap = new Map(
    (Array.isArray(units) ? units : [])
      .filter((unit) => unit?._id)
      .map((unit) => [String(unit._id), unit]),
  );
  const hydratedRows = (Array.isArray(rows) ? rows : []).map((row) => {
    const rawUnit = row?.unit;
    const unitId =
      typeof rawUnit === "string" ? rawUnit : rawUnit?._id;
    const knownUnit = unitId ? unitMap.get(String(unitId)) : null;
    if (!knownUnit || rawUnit?.building) return row;
    return { ...row, unit: { ...knownUnit, ...(rawUnit || {}) } };
  });
  return filterBillingRows(hydratedRows, entity);
};
