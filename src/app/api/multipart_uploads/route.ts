/* eslint-disable */

import { createMultipartUpload } from '~/lib/aps'

export async function POST(req: Request ) {

    const {filename, parts} : {filename: string, parts: number} = await req.json();
    const {uploadId, fileKey} = await createMultipartUpload(filename, parts)

    return Response.json({data: {uploadId, fileKey}})
}