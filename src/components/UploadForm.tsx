'use client'

import { Uploader } from "~/lib/Uploader";
import {useState} from "react";

export function UploadForm ({projectId}:{projectId:string}) {

    const [file, setFile] = useState<File | null>(null);
    const [button, setButton] = useState<string>("Upload File");
    const [uploadDisabled, setUploadDisabled] = useState<boolean>(false);

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault()
      if (file) {
        console
        const uploader = new Uploader({ 
            file: file,
            projectId: projectId 
        })
        .onProgress(({ percentage }) => {
            setButton(`Uploading: ${percentage}`);
            setUploadDisabled(true)
        })
        .onComplete((uploadResponse) => {
            setFile(null);
            setUploadDisabled(false)
            setButton("Upload File");
        })
        .onError((error) => {
            setButton("Error");
            console.error('upload error', error);
        });

        uploader.start()

      }
    }

    return (
        <form
            onSubmit={handleSubmit}
        >
            <input
                id="file"
                type="file"
                placeholder="Select the file"
                className="block w-full text-sm text-gray-900 border border-gray-300 rounded-md cursor-pointer bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-gradient-to-r file:from-rose-500 file:to-indigo-500 file:text-white hover:file:scale-105 transition-all"
                onChange={e => {
                    const files = e.target.files;
                    setFile(files && files.length > 0 && files[0] ? files[0] : null);
                }}
            />
            <button
                className='file:text-whit bg-linear-90 from-rose-500 to-indigo-500 rounded-md p-2 hover:scale-105 cursor-pointer'
                type='submit'
                disabled={uploadDisabled || !file}
            >
                {button}
        </button>
        </form>
    )
}