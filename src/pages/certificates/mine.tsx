import { useState } from "react";
import { useList } from "@refinedev/core";
import { Download } from "lucide-react";
import { Link } from "react-router";
import { CourseBadge } from "@/components/course-badge";
import { ListIntro } from "@/components/list-toolbar";
import { Pager } from "@/components/pager";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { certificatePath, certificatePdfUrl } from "@/lib/certificates";
import { formatIssueDate } from "@/lib/dates";
import type { CertificateSummary } from "@/types/index.types";

const PAGE_SIZE = 12;

const Achievement = ({ certificate }: { certificate: CertificateSummary }) => (
  <Card className="h-full">
    <CardContent className="flex h-full flex-col items-center gap-3 text-center">
      <CourseBadge className={certificate.revokedAt ? "opacity-40 grayscale" : ""} />
      <h2 className="text-lg font-semibold break-words">{certificate.courseName}</h2>
      <p className="text-sm text-muted-foreground">
        Earned on {formatIssueDate(certificate.issuedAt)}
      </p>
      {certificate.revokedAt ? (
        <Badge variant="destructive">Cancelled</Badge>
      ) : (
        <div className="mt-auto flex flex-wrap justify-center gap-2 pt-2">
          <Button size="sm" asChild>
            <Link to={certificatePath(certificate.code)}>View and share</Link>
          </Button>
          <Button size="sm" variant="outline" asChild>
            <a
              href={certificatePdfUrl(certificate.code)}
              aria-label={`Download the certificate for ${certificate.courseName}`}
            >
              <Download /> PDF
            </a>
          </Button>
        </div>
      )}
    </CardContent>
  </Card>
);

/** A learner's badges, each with its certificate. */
export const MyCertificates = () => {
  const [page, setPage] = useState(1);
  const { result, query } = useList<CertificateSummary>({
    resource: "certificates",
    pagination: { currentPage: page, pageSize: PAGE_SIZE },
  });
  const certificates = result?.data ?? [];

  return (
    <section className="class-view space-y-6">
      <ListIntro
        title="Achievements"
        description="Your badges and certificates, one for each course you complete."
      >
        <Button asChild>
          <Link to="/courses">Explore courses</Link>
        </Button>
      </ListIntro>
      {query.isSuccess && certificates.length === 0 && (
        <p className="text-muted-foreground">
          Nothing here yet. Complete every lesson and pass every quiz in a course
          to earn your first badge.
        </p>
      )}
      <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {certificates.map((certificate) => (
          <li key={certificate.code}>
            <Achievement certificate={certificate} />
          </li>
        ))}
      </ul>
      <Pager
        page={page}
        pageSize={PAGE_SIZE}
        total={result?.total ?? 0}
        isLoading={query.isPlaceholderData}
        onChange={setPage}
      />
    </section>
  );
};
