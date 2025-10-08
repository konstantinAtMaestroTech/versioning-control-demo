/* eslint-disable */

import { revalidatePath } from "next/cache";
import {finishMultipartUpload} from "~/lib/aps";
import { createCommit } from "~/server/queries";

export async function POST(req: Request, {params}: { params: Promise<{ uploadId: string }>}) {

    const uploadId = (await params).uploadId;
    const {projectId, fileKey, commitId, fileName}: {fileKey: string, projectId: string, fileName: string, commitId: string} = await req.json();

    const {data, urn} = await finishMultipartUpload(fileKey, uploadId);

    await createCommit({
        projectId: projectId,
        fileName: fileName, 
        commitId: commitId, 
        urn: urn,
    });

    revalidatePath("/");

    return Response.json({data: data, urn: urn})
}