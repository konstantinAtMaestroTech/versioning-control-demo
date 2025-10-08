'use server'

import {z} from "zod"
import { createProject } from "~/server/queries"

const FormSchemaCreateProject = z.object({
    name: z.string({
        required_error: "Name field is required for a new project"
    })
})


export async function createProjectAction(
    prevState: {message: string}, 
    formData: FormData
) {
    const validatedFields = FormSchemaCreateProject.safeParse({
        name: formData.get("name")
    })

    if (!validatedFields.success) {
        console.log(validatedFields.error.flatten().fieldErrors);
        return {
          message: 'Missing Fields',
        };
    }

    const {name} = validatedFields.data

    const data = await createProject({name})

    return data
}