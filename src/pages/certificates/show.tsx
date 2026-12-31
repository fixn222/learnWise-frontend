import { useNotification } from "@refinedev/core";
import { BadgeCheck, Download, Link2, Linkedin, XCircle } from "lucide-react";
import { Link, useParams } from "react-router";
import { CourseBadge } from "@/components/course-badge";
import { RecordLoader } from "@/components/form-page";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { certificatePdfUrl, linkedInUrl } from "@/lib/certificates";
import { formatDate, formatIssueDate } from "@/lib/dates";
import type { PublicCertificate } from "@/types/index.types";

type ValidCertificate = Extract<PublicCertificate, { revokedAt: null }>;

const CopyLink = () => {
  const { open } = useNotification();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      open?.({ type: "success", message: "Link copied" });
    } catch {
      open?.({
        type: "error",
        message: "The link couldn't be copied. Copy it from the address bar instead.",
      });
    }
  };
  return (
    <Button variant="outline" onClick={copy}>
      <Link2 /> Copy link
    </Button>
  );
};

const Valid = ({ certificate }: { certificate: ValidCertificate }) => (
  <>
    <Card className="border-2 border-primary/50">
      <CardContent className="flex flex-col items-center gap-4 px-6 py-10 text-center">
        <CourseBadge />
        <p className="font-semibold">Certificate of completion</p>
        <div className="space-y-2">
          <p className="text-muted-foreground">This certifies that</p>
          <h1 className="page-title break-words">{certificate.learnerName}</h1>
          <p className="text-muted-foreground">has successfully completed the course</p>
          <p className="text-xl font-bold break-words">{certificate.courseName}</p>
        </div>
        <p className="text-sm">
          Issued by LearnWise on {formatIssueDate(certificate.issuedAt)}
        </p>
        <p className="text-sm text-muted-foreground">
          Certificate number {certificate.code}
        </p>
      </CardContent>
    </Card>

    <p className="flex items-center justify-center gap-2 text-center font-medium">
      <BadgeCheck className="size-5 shrink-0 text-green-600" /> This is a valid
      LearnWise certificate.
    </p>

    <div className="flex flex-wrap justify-center gap-2">
      <Button asChild>
        <a href={certificatePdfUrl(certificate.code)}>
          <Download /> Download PDF
        </a>
      </Button>
      {certificate.isMine && (
        <Button variant="outline" asChild>
          <a href={linkedInUrl(certificate)} target="_blank" rel="noopener noreferrer">
            <Linkedin /> Add to LinkedIn
          </a>
        </Button>
      )}
      <CopyLink />
    </div>
    {certificate.isMine && (
      <p className="text-center text-sm text-muted-foreground">
        Anyone with the link can see this page, including your name.
      </p>
    )}
  </>
);

const Cancelled = ({ code, revokedAt }: { code: string; revokedAt: string }) => (
  <Card>
    <CardContent className="flex flex-col items-center gap-3 px-6 py-10 text-center">
      <XCircle className="size-12 text-destructive" />
      <h1 className="page-title">This certificate isn't valid</h1>
      <p>
        LearnWise cancelled certificate {code} on {formatDate(revokedAt)}.
      </p>
    </CardContent>
  </Card>
);

/** The public page of one certificate, where anyone can check that it's real. */
const CertificateShow = () => {
  const { code } = useParams();
  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 pb-8">
      {/* Search engines shouldn't list people's names. */}
      <meta name="robots" content="noindex" />
      <RecordLoader<PublicCertificate> resource="certificates" id={code}>
        {(certificate) =>
          certificate.revokedAt === null ? (
            <Valid certificate={certificate} />
          ) : (
            <Cancelled code={certificate.code} revokedAt={certificate.revokedAt} />
          )
        }
      </RecordLoader>
      <p className="text-center text-sm">
        <Link to="/courses" className="underline underline-offset-4">
          Explore free courses on LearnWise
        </Link>
      </p>
    </div>
  );
};

export default CertificateShow;
