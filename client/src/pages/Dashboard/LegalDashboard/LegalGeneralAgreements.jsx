import { useQuery } from "@tanstack/react-query";
import { LuExternalLink } from "react-icons/lu";
import AgTable from "../../../components/AgTable";
import PageFrame from "../../../components/Pages/PageFrame";
import useAxiosPrivate from "../../../hooks/useAxiosPrivate";

const LegalGeneralAgreements = () => {
  const axios = useAxiosPrivate();
  const { data: agreements = [], isLoading } = useQuery({
    queryKey: ["legal-general-agreements"],
    queryFn: async () => {
      const response = await axios.get("/api/company/get-company-documents/agreements");
      return Array.isArray(response.data?.agreements)
        ? response.data.agreements
        : [];
    },
  });

  const rows = agreements.map((agreement, index) => ({
    id: agreement._id || `general-agreement-${index}`,
    name: agreement.name || "Untitled Agreement",
    documentLink: agreement.documentLink,
  }));

  return (
    <div className="p-4">
      <PageFrame>
        <AgTable
          columns={[
            { field: "name", headerName: "Agreement", flex: 1 },
            {
              field: "documentLink",
              headerName: "Open",
              width: 120,
              cellRenderer: (params) =>
                params.value ? (
                  <a
                    href={params.value}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary underline"
                  >
                    Open <LuExternalLink size={14} />
                  </a>
                ) : (
                  "-"
                ),
            },
          ]}
          data={rows}
          tableTitle="General Agreements"
          tableHeight={400}
          hideFilter
          search
          loading={isLoading}
          useMeetingTableCard={false}
          standardToolbarStyle
          compactToolbar
          rowHeight={46}
          titleDivider
          searchAlignment="left"
          exportButtonVariant="light"
        />
      </PageFrame>
    </div>
  );
};

export default LegalGeneralAgreements;
