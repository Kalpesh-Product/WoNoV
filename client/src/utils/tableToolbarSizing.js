export const shouldStackTableToolbar = ({ width, searchWidth = 0, dateWidth = 0, actionsWidth = 0, gap = 12 }) =>
  width < dateWidth + 2 * Math.max(searchWidth, actionsWidth) + 2 * gap;

export const getToolbarGroupWidth = (itemWidths = [], gap = 0) => {
  const visibleWidths = itemWidths.filter((width) => Number.isFinite(width) && width > 0);
  return visibleWidths.reduce((total, width) => total + width, 0) +
    Math.max(0, visibleWidths.length - 1) * gap;
};
