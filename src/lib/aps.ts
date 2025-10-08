"use server"

/* eslint-disable */

import {SdkManagerBuilder} from "@aps_sdk/autodesk-sdkmanager";
import {AuthenticationClient, Scopes} from "@aps_sdk/authentication";
import {OssClient, Region, PolicyKey} from "@aps_sdk/oss";
import {ModelDerivativeClient, View, OutputType} from "@aps_sdk/model-derivative";
import { env } from "~/env";

const sdkManager = SdkManagerBuilder.create().build();
const authenticationClient = new AuthenticationClient({sdkManager});
const ossClient = new OssClient({sdkManager});
const modelDerivativeClient = new ModelDerivativeClient({sdkManager});

const APS_CLIENT_ID = env.APS_CLIENT_ID;
const APS_CLIENT_SECRET = env.APS_CLIENT_SECRET;
const APS_BUCKET = `${APS_CLIENT_ID.toLowerCase()}-basic-app`;

const baseURL = "https://developer.api.autodesk.com/oss/v2"

export async function getInternalToken() {
    const credentials = await authenticationClient.getTwoLeggedToken(APS_CLIENT_ID, APS_CLIENT_SECRET, [
        Scopes.DataRead,
        Scopes.DataCreate,
        Scopes.DataWrite,
        Scopes.BucketCreate,
        Scopes.BucketRead
    ]);
    return credentials;
};

export async function getPublicToken() {
    const credentials = await authenticationClient.getTwoLeggedToken(APS_CLIENT_ID, APS_CLIENT_SECRET, [
        Scopes.DataRead
    ]);
    return credentials;
};

export async function ensureBucketExists(bucketKey: string) {
    const { access_token } = await getInternalToken();
    try {
        await ossClient.getBucketDetails(bucketKey, {accessToken: access_token});
    } catch (err) {
        if (err instanceof Response && err.status === 404) {
            await ossClient.createBucket(Region.Emea, {
                bucketKey: bucketKey,
                policyKey: PolicyKey.Persistent
            });
        } else {
            throw err;  
        }
    }
};

export async function listObjects() {
    await ensureBucketExists(APS_BUCKET);
    const { access_token } = await getInternalToken();
    let resp = await ossClient.getObjects(APS_BUCKET, { limit: 64, accessToken: access_token });
    let objects = resp.items;
    while (resp.next) {
        const startAt = new URL(resp.next).searchParams.get('startAt');
        if (startAt) {
            resp = await ossClient.getObjects(APS_BUCKET, { limit: 64, startAt: startAt, accessToken: access_token });
            objects = objects.concat(resp.items);
        }
    }
    return objects;
};

export async function uploadObject(objectName: string, sourceToUpload: Buffer | string, onProgress: (percentCompleted: number) => void) {
    await ensureBucketExists(APS_BUCKET);
    const {access_token} = await getInternalToken();
    const obj = await ossClient.upload(APS_BUCKET, objectName, sourceToUpload, {accessToken: access_token, onProgress: onProgress});
    return obj;
}

export async function createMultipartUpload (objectName: string, numberOfParts: number) {
    await ensureBucketExists(APS_BUCKET);
    const {access_token} = await getInternalToken();

    const res = await fetch(`${baseURL}/buckets/${APS_BUCKET}/objects/${objectName}/signeds3upload?parts=${numberOfParts}`, {
        method: "GET",
        headers: {
            'Authorization': `Bearer ${access_token}`,
            'Content-Type': 'application/json'
        }
    })

    const data = await res.json();

    const {uploadKey} = data;

    return {
        uploadId: uploadKey as string,
        fileKey: objectName
    }
}

export async function GetPartSignedURL (partNumber: number, objectName: string, uploadKey: string) {

    await ensureBucketExists(APS_BUCKET);
    const {access_token} = await getInternalToken();

    const res = await fetch(`${baseURL}/buckets/${APS_BUCKET}/objects/${objectName}/signeds3upload?parts=1&firstPart=${partNumber}&uploadKey=${uploadKey}`, {
        method: "GET",
        headers: {
            'Authorization': `Bearer ${access_token}`,
            'Content-Type': 'application/json'
        }
    })

    const data = await res.json();

    const {urls} = data;

    return {
        signedUrl: urls[0]
    }

}

export async function finishMultipartUpload (fileKey: string, uploadId: string) {

    await ensureBucketExists(APS_BUCKET);
    const {access_token} = await getInternalToken();

    console.log('finishMulitpartUpload - uploadId', uploadId);

    const res = await fetch(`${baseURL}/buckets/${APS_BUCKET}/objects/${fileKey}/signeds3upload`, {
        method: "POST",
        headers: {
            'Authorization': `Bearer ${access_token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            uploadKey: uploadId
        })
    });

    const data = await res.json();

    console.log('finishMultipartUpload - data', data)
    const urn = urnify(data.objectId);
    const result = await translateObject(urn, undefined);

    return {
        data: data,
        urn: urn
    };

}

export async function translateObject(urn: string, rootFilename: string | undefined) {
    const { access_token } = await getInternalToken();
    console.log('we are inside the tranlation job')
    const job = await modelDerivativeClient.startJob({
        input: {
            urn,
            compressedUrn: !!rootFilename,
            rootFilename
        },
        output: {
            formats: [{
                views: [View._2d, View._3d],
                type: OutputType.Svf,
                advanced: {
                    conversionMethod: "v4"
                }
            }]
        }
    }, {
        accessToken: access_token,
        xAdsForce: true
    });
    return job.result;
}

export async function getManifest(urn: string) {
    const { access_token } = await getInternalToken();
    try {
        const manifest = await modelDerivativeClient.getManifest(urn, {accessToken: access_token});
        return manifest;
    } catch (err: any) {
        if (err.axiosError.response.status === 404) {
            return null;
        } else {
            throw err;
        }
    }
};

export async function getThumbnails(urns: string[]) {
    const { access_token } = await getInternalToken();
    const results = [];

    for (const urn of urns) {
        try {
            const res = await fetch(`https://developer.api.autodesk.com/modelderivative/v2/designdata/${urn}/thumbnail`, {
                method: "GET",
                headers: {
                    'Authorization': `Bearer ${access_token}`
                }
            });
            results.push(res);
        } catch (err: any) {
            throw err;
        }
    }

    return results;
}

export async function getThumbnail(urn: string) {
    const { access_token } = await getInternalToken();

    try {
        const res = await fetch(`https://developer.api.autodesk.com/modelderivative/v2/designdata/${urn}/thumbnail`, {
            method: "GET",
            headers: {
                'Authorization': `Bearer ${access_token}`
            }
        });

        return res.blob();

    } catch (err: any) {
        throw err;
    }
}

function urnify(id: string) {return Buffer.from(id).toString('base64').replace(/=/g, '')};