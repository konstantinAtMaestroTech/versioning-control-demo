/* eslint-disable */

import { GetPartSignedURL } from "~/lib/aps";

export async function POST(req: Request, {params}: { params: Promise<{ uploadId: string }>}) {

    const uploadId = (await params).uploadId;

    const {fileKey, partNumber} = await req.json();

    const {signedUrl} = await GetPartSignedURL(partNumber, fileKey, uploadId);

    return Response.json({data: {signedUrl}});

}