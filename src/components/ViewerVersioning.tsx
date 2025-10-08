'use client'

import {useState} from 'react';
import {Viewer} from '~/components/Viewer'

export default function ViewerVersioning({commits}:{
    commits: {
        projectId: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date | null;
        fileName: string | null;
        urn: string;
    }[]
}) {

    const [commit, setCommit] = useState(commits.length > 0 ? commits[0] : undefined)

    return (
        <>
            <Viewer
                urn={commit ? commit.urn : undefined}
            />
            <div
                className='grid grid-cols-2 border-2 border-pink-500 h-full p-1'
            >
                <div
                    className='flex flex-col border border-amber-300 items-center'
                >
                    <span
                        className=''
                    >
                        Select the Version
                    </span>
                    <div
                        className='flex flex-col w-full h-full border-2 border-b-emerald-900 overflow-auto p-2 gap-2'
                    >
                        {commits.map((commit) => {
                            return (
                                <div
                                    key={commit.id}
                                    onClick={() => {setCommit(commit)}}
                                    className="cursor-pointer bg-amber-200 rounded-md hover:bg-amber-500"
                                >
                                    {commit.fileName} | {commit.createdAt.toUTCString()}
                                </div>
                            )
                        })}
                    </div>
                </div>
                <div
                    className='flex flex-col border border-amber-300 items-center'
                >
                    <span
                        className=''
                    >
                        Changes
                    </span>
                    <div
                        className='w-full h-full border-2 border-b-emerald-900 overflow-auto'
                    >

                    </div>
                </div>
            </div>
        </>
    )
}