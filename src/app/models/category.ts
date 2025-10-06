import { Task, TaskFilters } from "./task";

export interface Category {
    id: string;
    name: string;
    color: string;
    icon: string;
}

export interface AppState{
    tasks: Task[];
    filters: TaskFilters;
    selectedTask: Task | null;
}
