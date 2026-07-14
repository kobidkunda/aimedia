import type { ProjectDetail } from '@/lib/route-data';
import { EditorMediaRail } from './EditorMediaRail';
import { EditorInspector } from './EditorInspector';
import { EditorTimeline } from './EditorTimeline';

export function EditorWorkspace({ project }: { project: ProjectDetail }) {
  return (
    <div className="editorWorkspace">
      <EditorMediaRail assets={project.recentAssets} />
      <section className="editorWorkspace__canvas">
        <div className="ui-media-preview">
          <span className="ui-muted">Canvas preview · {project.name}</span>
        </div>
        <EditorInspector />
      </section>
      <EditorTimeline />
    </div>
  );
}
