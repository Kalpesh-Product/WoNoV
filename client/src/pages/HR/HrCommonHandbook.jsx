import { useId, useState } from "react";
import biznestLogo from "../../assets/biznest/biznest_logo.jpg";
import hierarchy from "../../assets/hierarchy-new.png";
import { Accordion, AccordionDetails, AccordionSummary, Skeleton } from "@mui/material";
import { IoIosArrowDown, IoIosArrowForward } from "react-icons/io";
import { MdBusiness, MdFolderOpen } from "react-icons/md";
import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { useTopDepartment } from "../../hooks/useTopDepartment";

const handbookAccordionSx = {
  border: "1px solid #dbe4f0",
  borderRadius: "12px !important",
  boxShadow: "0 2px 8px rgba(30, 61, 115, 0.08)",
  overflow: "hidden",
  "&:before": { display: "none" },
  "&.Mui-expanded": { margin: 0 },
};
const handbookContentCardClass = "w-full rounded-2xl border border-[#e3e9f1] bg-white px-5 py-4 shadow-[0_2px_8px_rgba(15,23,42,0.06)]";

const HandbookCollapsibleSection = ({ title, icon: Icon, children }) => {
  const [open, setOpen] = useState(false);
  const contentId = useId();

  return (
    <section className="shared-form-section profile-handbook-section">
      <button
        type="button"
        className="shared-form-section-heading w-full text-left hover:bg-[#f8fbff]"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((current) => !current)}
      >
        <Icon aria-hidden="true" />
        <span className="handbook-heading-title">{title}</span>
        <span className={`ml-auto text-[#1E3D73] transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden="true">
          <IoIosArrowDown size={20} />
        </span>
      </button>
      {open && <div id={contentId} className="p-4">{children}</div>}
    </section>
  );
};

const HrCommonHandbook = () => {
  const [generalDoc, setGeneralDoc] = useState(null); // initially null
  const axios = useAxiosPrivate();
  const isTop = useTopDepartment();

  const navigate = useNavigate();
  const { auth } = useAuth();
  const { data: companyDocuments = {}, isLoading: isDocumentsLoading } =
    useQuery({
      queryKey: ["companyDocuments", generalDoc],
      queryFn: async () => {
        if (!generalDoc) return {}; // don't run until type is selected
        try {
          const response = await axios.get(
            `/api/company/get-company-documents/${generalDoc}`,
          );
          return response.data;
        } catch (error) {
          toast.error(error.message);
          return {};
        }
      },
      enabled: !!generalDoc, // disables initial fetch until a type is selected
    });

  const { data: departmentData = [], isLoading } = useQuery({
    queryKey: ["departmentData"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/departments/get-departments");
        return response.data;
      } catch (error) {
        console.warn(error.message);
        return [];
      }
    },
  });

  const departmentList = isLoading
    ? []
    : departmentData
        .map((item) => ({
          id: item._id,
          title: item.name,
        }))
        .sort((a, b) => a.title.localeCompare(b.title));

  const userDepartmentIds = auth.user?.departments?.map((d) => d._id) || [];

  const filteredAccordionData = isTop.isTop
    ? departmentList
    : departmentList.filter(
        (dep) => userDepartmentIds.includes(dep.id), // assuming dep.id is the department's ID in `departmentList`
      );

  const accordionDataGeneral = [
    {
      id: 1,
      title: "SOPs",
      content: (
        <div className="flex flex-col gap-4">
          {isDocumentsLoading ? (
            <div className="flex flex-col gap-3 py-1">
              <Skeleton variant="rounded" height={38} />
              <Skeleton variant="rounded" height={38} />
            </div>
          ) : companyDocuments?.[generalDoc]?.length > 0 ? (
            companyDocuments[generalDoc].map((doc) => (
              <div key={doc._id} className="flex items-center justify-between rounded-xl border border-[#e2e8f0] bg-white px-4 py-3">
                <div>
                  <span className="text-content">{doc.name}</span>
                </div>
                <div>
                  <a
                    href={doc.documentLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center rounded-lg border border-[#dbe4f0] p-2 text-[#1E3D73] hover:bg-[#eef4ff]"
                  >
                    <IoIosArrowForward />
                  </a>
                </div>
              </div>
            ))
          ) : (
            <span className="text-sm text-gray-500">
              No documents available.
            </span>
          )}
        </div>
      ),
    },
    {
      id: 2,
      title: "Policies",
      content: (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between rounded-xl border border-[#e2e8f0] bg-white px-4 py-3">
            <div>
              <span className="text-content">Work From Home Policy</span>
            </div>
            <div className="flex-row">
              <span aria-hidden="true" className="rounded-lg border border-[#dbe4f0] p-2 text-[#1E3D73]">
                <IoIosArrowForward />
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-[#e2e8f0] bg-white px-4 py-3">
            <div>
              <span className="text-content">Timings Policy</span>
            </div>
            <div>
              <span aria-hidden="true" className="rounded-lg border border-[#dbe4f0] p-2 text-[#1E3D73]">
                <IoIosArrowForward />
              </span>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <section className={handbookContentCardClass}>
        <div className="flex flex-col gap-5">
          <img
            className="mx-auto h-28 w-auto max-w-full rounded-lg object-contain"
            src={biznestLogo}
            alt="BIZ Nest logo"
          />
          <p className="text-content leading-7 text-[#24324a]">
                BIZ Nest ( Business with a Nest ) is the way of our Future
                Lifestyle! As data and trends indicate, our ecosystem has
                already started witnessing a strong and focused nomad community
                which has relocated and activated its lifestyle from aspiring
                destinations across the world and this community is growing
                bigger every year. Bold founders, professionals and even
                salaried individuals have quit their busy city lifestyle and
                have started living a healthy and happy lifestyle in smaller
                towns. We are building the bridge for these nomads by helping
                them settle in an aspiring destination like Goa via our
                fully-stack solution by providing co-working, co-living and
                workations to ensure their HAPPINESS!
                <br />
                <br />
                We are an early adapted platform of our FUTURE Lifestyle which
                we are confident will get fully activated in the global
                ecosystem by the end of this decade. We are the only Destination
                Based Lifestyle Subscription Platform in India targeted to
                become a National Destination Based Lifestyle Subscription
                Platform by the end of this decade due to our first mover
                advantage.
          </p>
        </div>
      </section>

      <section className={handbookContentCardClass}>
        <div className="h-[35rem] overflow-auto">
          <img
            src={hierarchy}
            alt="BIZ Nest organization chart"
            className="mx-auto h-full min-w-[900px] object-contain"
          />
        </div>
      </section>

      <HandbookCollapsibleSection title="General" icon={MdFolderOpen}>
        <div className="flex flex-col gap-3">
          {accordionDataGeneral.map((item) => (
            <Accordion
              sx={handbookAccordionSx}
              key={item.id}
              onChange={() => {
                if (item.title === "SOPs") setGeneralDoc("sop");
                else if (item.title === "Policies") setGeneralDoc("policies");
              }}
            >
              <AccordionSummary
                expandIcon={<IoIosArrowDown />}
                aria-controls={`panel${item.id}-content`}
                id={`panel${item.id}-header`}
                sx={{ minHeight: 58, px: 2.5, "&.Mui-expanded": { minHeight: 58 } }}
              >
                <span className="text-subtitle font-pmedium text-[#1E3D73]">{item.title}</span>
              </AccordionSummary>
              <AccordionDetails sx={{ borderTop: "1px solid #e5ebf3", padding: "1rem" }}>
                {item.content}
              </AccordionDetails>
            </Accordion>
          ))}
        </div>
      </HandbookCollapsibleSection>

      <HandbookCollapsibleSection title="Departments" icon={MdBusiness}>
        <div className="flex flex-col gap-3">
          {isLoading ? Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={`department-handbook-${index}`} variant="rounded" height={58} />
          )) : filteredAccordionData.map((item) => (
            <Accordion
              sx={handbookAccordionSx}
              key={item.id}
            >
              <AccordionSummary
                expandIcon={<IoIosArrowDown />}
                sx={{ minHeight: 58, px: 2.5, "&.Mui-expanded": { minHeight: 58 } }}
              >
                <span className="text-subtitle font-pmedium text-[#1E3D73]">{item.title}</span>
              </AccordionSummary>
              <AccordionDetails sx={{ borderTop: "1px solid #e5ebf3", padding: "1rem" }}>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between rounded-xl border border-[#e2e8f0] bg-white px-4 py-3">
                    <span className="text-content">SOP's</span>
                    <button
                      type="button"
                      aria-label={`Open ${item.title} SOPs`}
                      className="rounded-lg border border-[#dbe4f0] p-2 text-[#1E3D73] hover:bg-[#eef4ff]"
                      onClick={() =>
                        navigate(`${item.title}`, {
                          state: {
                            departmentId: item.id,
                            departmentName: item.title,
                            documentType: "sop",
                          },
                        })
                      }
                    >
                      <IoIosArrowForward />
                    </button>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-[#e2e8f0] bg-white px-4 py-3">
                    <span className="text-content">Policies</span>
                    <button
                      type="button"
                      aria-label={`Open ${item.title} policies`}
                      className="rounded-lg border border-[#dbe4f0] p-2 text-[#1E3D73] hover:bg-[#eef4ff]"
                      onClick={() =>
                        navigate(`${item.title}`, {
                          state: {
                            departmentId: item.id,
                            departmentName: item.title,
                            documentType: "policies",
                          },
                        })
                      }
                    >
                      <IoIosArrowForward />
                    </button>
                  </div>
                </div>
              </AccordionDetails>
            </Accordion>
          ))}
        </div>
      </HandbookCollapsibleSection>
    </div>
  );
};

export default HrCommonHandbook;
