const COLUMNS = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
};

const KpiGrid = ({ columns = 4, children }) => (
  <div
    className={`grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 ${COLUMNS[columns] || COLUMNS[4]}`}
  >
    {children}
  </div>
);

export default KpiGrid;
