import Link from "next/link";
import { getProjects } from "~/server/queries";
import CreateProject from "~/components/createProject";
import { createProjectAction } from "~/app/actions";

export default async function HomePage() {

  const projects = await getProjects()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2">
      <h1
        className="text-2xl font-bold"
      >Versioning control system</h1>
      <h2>Please select the project</h2>

      <div
        className="border-2 p-2 h-64 overflow-auto"
      >
        {projects.map((project) => {
          return (
            <Link
              href={`/${project.id}`}
              key={project.id}
            >
              <div 
                id={project.id}
                className="rounded-md bg-gradient-to-br gra from-indigo-400 to-rose-600 text-white p-1.5 hover:scale-105"
              >
                <span>{project.name}</span>
              </div>
            </Link>
          )
        })}
      </div>

      <h2>Create a new project</h2>
      <CreateProject
        createFunction={createProjectAction}
      />

    </main>
  );
}
