'use client'

import { useState, useActionState } from "react"
import { SubmitButton } from "./SubmitButton";

const initialState = {
    message: ''
}

export default function CreateProject({createFunction} : {createFunction: (prevState: {message: string}, formData: FormData) => Promise<{
    message: string;
}>}) {

    const [name, setName] = useState<string>('');
    const [state, formAction] = useActionState(createFunction, initialState)

    return (
        <form 
            action={formAction}
            onSubmit={() => {
                setName('')
            }}
            className="flex border-2 p-2 gap-2"
        >
            <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                name="name"
                required
                className="border-2"
                placeholder="Type the project name"
            />

            <SubmitButton/>
        </form>
    )
}