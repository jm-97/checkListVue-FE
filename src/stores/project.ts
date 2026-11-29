
import { defineStore } from 'pinia'
import type { ActivityUpdate, Environment, Project, ProjectCreationDTO, ProjectDTO, TextUpdate } from '@/interfaces/projects'
import type { State } from '@/interfaces/state'
import { archiveProjectById, createProject, deleteProjectById, getPJDetails, getProjectsOverall, getStatiOverall, getTemplate, putActivity, putText } from '@/services/project.services'
import type { Stato } from '@/interfaces/stati'
import { toast } from "vue-toastflow";
export const projectStore = defineStore('projects', {

  state: (): State => ({
    projects: [],
    currentProjectDetails: {
      id: "",
      projectId: "",
      name: "",
      archived: false,
      environments: []
    },
    currentTemplate: {
      id: "",
      projectId: "",
      name: "",
      archived: false,
      environments: []
    },
    stato: [],
    loadingCount: 0
  }),
  getters: {
    isLoading: (state) => state.loadingCount > 0,
    getProjectById: (state: State) => {
      return (id: string):ProjectDTO => (state.projects.find((project) => project.projectId === id))!;
    },
    getProjects: (state:State):ProjectDTO[] => {
      return state.projects.filter((project) => !project.archived)
    },
    getArchivedProjects: (state:State):ProjectDTO[] => {
      return state.projects.filter((project) => project.archived)
    },
  },
  actions: {
    async getProjectDetails(id: string):Promise<void> {
      this.startLoading()
      try {
        const data = await getPJDetails(id)
        this.currentProjectDetails = data!;
      } catch (err: any) {
        toast.error({ title: "Error", description: err.message });
      } finally {
        this.stopLoading()
      }
    },
    async getTemplateDetails():Promise<void> {
      this.startLoading()
      try {
        const data = await getTemplate()
        this.currentTemplate = data!;
      } catch (err: any) {
        toast.error({ title: "Error", description: err.message });
      } finally {
        this.stopLoading()
      }
    },
    getStatiOverall(): void {
      const data = getStatiOverall()
      this.stato = data;
    },
    async putActivityStatus(activity: ActivityUpdate):Promise<void> {
      this.startLoading()
      try {
        const data = await putActivity(activity)
      } catch (err: any) {
        toast.error({ title: "Error", description: err.message });
      } finally {
        this.stopLoading()
      }
    },
    async putActivityText(text: TextUpdate):Promise<void> {
      this.startLoading()
      try {
        const data = await putText(text)
      } catch (err: any) {
        toast.error({ title: "Error", description: err.message });
      } finally {
        this.stopLoading()
      }
    },
    putProjectDetailsSuccess(project: Project) {
      this.currentProjectDetails = project;
    },
    putCurrentTemplate(payload: Environment[]) {
      this.currentProjectDetails.environments = payload;
    },
    async getProjectOverall():Promise<void> {
      this.startLoading()
      try {
        const data: ProjectDTO[] = await getProjectsOverall();
        this.projects = data
      } catch (err: any) {
        toast.error({ title: "Error", description: err.message });
      } finally {
        this.stopLoading()
      }
    },
    async createProjectOverall(pj: ProjectCreationDTO):Promise<void> {
      this.startLoading()
      try {
        const data: ProjectDTO = await createProject(pj);
        this.projects.push(data)
      } catch (err: any) {
        toast.error({ title: "Error", description: err.message });
      } finally {
        this.stopLoading()
      }
    },
    startLoading():void {
      this.loadingCount++
    },
    stopLoading():void {
      this.loadingCount--
    },
    async removeProjectOverall(id: string):Promise<void> {
      this.startLoading()
      try {
        const data: Project = await deleteProjectById(id);
        this.projects.splice(this.projects.findIndex(projectStored => projectStored.id === id), 1)
      } catch (err: any) {
        toast.error({ title: "Error", description: err.message });
      } finally {
        this.stopLoading()
      }
    },
    async updateArchivationProject(project: ProjectDTO):Promise<void> {
      this.startLoading()
      try {
        const data: ProjectDTO = await archiveProjectById(project);
        this.projects[this.projects.findIndex(projectStored => projectStored.id === data.id)]!.archived = data.archived;
      } catch (err: any) {
        toast.error({ title: "Error", description: err.message });
      } finally {
        this.stopLoading()
      }
    },
  },
})
