import { useGetIdentity } from "@refinedev/core";
import type { Identity } from "@/lib/auth-client";
import { UserRole } from "@/types/index.types";
import { AllCertificates } from "./all";
import { MyCertificates } from "./mine";

const CertificatesList = () => {
  const { data: identity } = useGetIdentity<Identity>();
  if (!identity) return null;
  return identity.role === UserRole.ADMIN ? <AllCertificates /> : <MyCertificates />;
};

export default CertificatesList;
