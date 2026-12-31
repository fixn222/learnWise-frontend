import { BACKEND_BASE_URL } from "@/constants";

export const certificatePath = (code: string) => `/certificates/${code}`;

export const certificatePdfUrl = (code: string) =>
  `${BACKEND_BASE_URL}certificates/${code}/pdf`;

/** Opens LinkedIn's "Add licence or certification" form with everything filled in. */
export const linkedInUrl = (certificate: {
  code: string;
  courseName: string;
  issuedAt: string;
}) => {
  const issued = new Date(certificate.issuedAt);
  const params = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: certificate.courseName,
    organizationName: "LearnWise",
    issueYear: String(issued.getUTCFullYear()),
    issueMonth: String(issued.getUTCMonth() + 1),
    certId: certificate.code,
    certUrl: `${window.location.origin}${certificatePath(certificate.code)}`,
  });
  return `https://www.linkedin.com/profile/add?${params}`;
};
