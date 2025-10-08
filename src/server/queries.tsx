'server-only'

import {db} from '~/server/db/index'
import { 
    projects,
    commits 
} from '~/server/db/schema'
import {
    eq
} from 'drizzle-orm'

export async function getProjects() {
    const projects = await db.query.projects.findMany()
    return projects
}

export async function getProject(projectId: string) {
    const project = await db.query.projects.findFirst({
        where: eq(projects.id, projectId)
    })
    return project
}

export async function createProject({name} : {name: string}) {
    const result = await db.insert(projects).values({
        name: name
    }).returning()

    if (result && result.length > 0) {
        return {message: "Success"}
    } else {
        return {message: "Fail"}
    }

}

export async function getCommits(projectId: string) {
    const result = await db.query.commits.findMany({
        where: eq(commits.projectId, projectId)
    })
    return result
}

export async function createCommit({
    projectId,
    fileName,
    urn,
    commitId 
}:{
    projectId: string;
    fileName: string;
    urn: string;
    commitId: string
}) {
    const result = await db.insert(commits).values({
        id: commitId,
        projectId: projectId,
        fileName: fileName,
        urn: urn
    }).returning()

    if (result && result.length > 0) {
        return {message: "Success"}
    } else {
        return {message: "Fail"}
    }
}