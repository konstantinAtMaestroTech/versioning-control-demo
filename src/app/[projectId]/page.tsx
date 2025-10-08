import {
    getCommits,
    getProject
} from '~/server/queries';
import { UploadForm } from '~/components/UploadForm';
import ViewerVersioning from '~/components/ViewerVersioning';


export default async function ProjectPage({params} : {params: Promise<{
    projectId: string
}>}) {

    const {projectId} = await params;
    const commits = await getCommits(projectId);
    const project = await getProject(projectId);

    if (!project) {
        return <div>Project is not found or deleted</div>
    }

    return (
        <main
            className='flex min-h-screen flex-col items-center justify-center'
        >
            <h1>Project {project.name}</h1>
            <div
                className='relative grid grid-cols-2 w-full h-[500px] border-4 border-rose-600'
            >
                <div 
                    id="forgeViewer"
                    className='absolute border-2 border-amber-500 w-[500px] h-[300px] top-[100px] left-[100px]'
                ></div>
                <div
                    className='col-start-2 flex flex-col border-2 border-l-fuchsia-600 m-2 p-2 gap-2'
                >
                    <div
                        className='flex border-2 border-cyan-300 p-2 gap-2 items-center'
                    >
                        <span>Upload the new version of the file</span>
                        <UploadForm
                            projectId={projectId}
                        />
                    </div>
                    <ViewerVersioning
                        commits={commits}
                    />
                </div>
            </div>
        </main>
    )
}