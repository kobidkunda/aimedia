import { requirePageUser } from "../../../lib/page-auth";
import { getProjectsForUser } from "../../../lib/route-data";
import { PageHeader } from "../../../components/PagePrimitives";
import ProjectsClient from "./ProjectsClient";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const user = await requirePageUser("/projects");
  const projects = await getProjectsForUser(user.id);

  const serializedProjects = projects.map((p) => ({
    id: p.id,
    name: p.name,
    updatedAt: p.updatedAt.toISOString(),
    assetCount: p.assetCount,
    jobCount: p.jobCount,
  }));

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Projects"
        title="Creative production scopes"
        description="Organize generations, assets, comments, review links, and brand kits by project."
        analyticsId="page-projects"
      />
      <ProjectsClient initialProjects={serializedProjects} userId={user.id} />
    </div>
  );
}
