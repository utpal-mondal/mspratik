import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import RightDrawer from "@/components/ui/RightDrawer";
import apiService from "@/services/api";
import { CompanyRecord } from "@/types/company-details/types";

interface ViewCompanyDrawerProps {
  companyId: number | null;
  onClose: () => void;
  canEdit: boolean;
}

const DetailSection = ({
  title,
  details,
}: {
  title: string;
  details: { label: string; value?: string }[];
}) => (
  <section className="rounded-md border border-[#D5DDE6] bg-white p-4 shadow-sm">
    <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#0F2A47]">
      {title}
    </h4>
    <div className="grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
      {details.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <div className="text-sm font-semibold text-[#5B6A7A]">{label}</div>
          <div className="mt-0.5 break-words text-sm text-[#17222E]">
            {value?.trim() || "-"}
          </div>
        </div>
      ))}
    </div>
  </section>
);

const ViewCompanyDrawer: React.FC<ViewCompanyDrawerProps> = ({ companyId, onClose, canEdit }) => {
  const router = useRouter();
  const [company, setCompany] = useState<CompanyRecord | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!companyId) {
      setCompany(null);
      return;
    }

    const fetchCompany = async () => {
      try {
        setLoading(true);
        setCompany(null);
        const res = await apiService.getCompany(companyId);
        setCompany(res?.data?.data || null);
      } catch (error) {
        console.error("Error fetching company:", error);
        toast.error("Failed to fetch company details");
        onClose();
      } finally {
        setLoading(false);
      }
    };
    fetchCompany();
  }, [companyId]);

  return (
    <RightDrawer
      isOpen={!!companyId}
      onClose={onClose}
      title="Company Details"
      width="w-full max-w-5xl"
      onEdit={
        company && canEdit
          ? () => {
              onClose();
              void router.push(`/company-details/update?id=${company.id}`);
            }
          : undefined
      }
    >
      <div
        className="flex flex-col min-h-full text-[#17222E]"
        style={{ fontFamily: "'IBM Plex Sans', 'Helvetica Neue', Helvetica, sans-serif" }}
      >
        {loading || !company ? (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-sm text-[#5B6A7A]">Loading company details...</p>
          </div>
        ) : (
          <>
            <div className="border-b border-[#E6EBF1] bg-[#F8FAFC] px-5 py-3">
              <div className="flex items-center gap-1.5 text-sm">
                <span className="font-medium text-[#4D6178]">Company :</span>
                <span className="font-semibold text-[#0F2A47] capitalize">
                  {company.name}
                </span>
              </div>
            </div>

            <div className="flex-1 space-y-3 p-3 sm:p-4">
              <DetailSection
                title="Company Info"
                details={[
                  { label: "Email", value: company.email },
                  { label: "Phone", value: company.phone_number },
                  { label: "VAT Number", value: company.vat_number },
                  { label: "Language", value: company.language },
                  { label: "Currency", value: company.currency },
                ]}
              />
              <DetailSection
                title="Address"
                details={[
                  { label: "Address", value: company.address },
                  { label: "Address 2", value: company.address_2 },
                  { label: "Post Code", value: company.post_code },
                  { label: "City", value: company.city },
                  { label: "Region", value: company.region },
                  { label: "Country", value: company.country },
                ]}
              />
              <DetailSection
                title="Contact Person"
                details={[
                  { label: "Name", value: company.contact_name },
                  { label: "Email", value: company.contact_email },
                  { label: "Phone", value: company.contact_phone },
                ]}
              />
              <DetailSection
                title="Other"
                details={[
                  { label: "Remarks", value: company.remark },
                  { label: "Location API", value: company.location_api },
                ]}
              />
            </div>
          </>
        )}
      </div>
    </RightDrawer>
  );
};

export default ViewCompanyDrawer;
