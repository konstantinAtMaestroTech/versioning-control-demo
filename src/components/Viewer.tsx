'use client'

import {useEffect, type RefObject} from 'react';
import {initViewer, loadModel} from '~/lib/viewer'

export function Viewer({
    urn
}:{
    urn: string | undefined
}) {

    useEffect(() => {
        if (typeof window !== "undefined" && window.Autodesk) {
            const container = document.getElementById("forgeViewer")
            initViewer(container).then((viewer) => {
                if (urn) {
                    loadModel(viewer, urn);
                }
            }).catch( (reason) => {
                console.log("InitViewer promise was rejected, ", reason)
            });
        }
    }, [urn]);

    return (
        <></>
    )
}