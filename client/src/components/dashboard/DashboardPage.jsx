// Outer wrapper of every new dashboard: page padding and the gap between sections.
// "contain" stops wide tables from stretching the app layout; they scroll instead.
const DashboardPage = ({ children }) => (
  <div className="flex min-w-0 flex-col gap-4 p-4 [contain:inline-size]">
    {children}
  </div>
);

export default DashboardPage;
