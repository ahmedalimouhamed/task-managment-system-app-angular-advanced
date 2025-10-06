export interface Task {
    id: string;
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    status: 'todo' | 'in-progress' | 'completed';
    dueDate: Date | null;
    tags: string[];
    createdAt: Date;
    updatedAt: Date;
    completedAt: Date | null;
}

export interface TaskFilters {
    search: string;
    status: Task['status'] | 'all';
    priority: Task['priority'] | 'all';
    tags: string[];
    sortBy: 'dueDate' | 'priority' | 'createdAt' | 'title';
    sortOrder: 'asc' | 'desc';
}

export interface TaskStats{
    total: number;
    completed: number;
    inProgress: number;
    todo: number;
    overdue: number;
}
