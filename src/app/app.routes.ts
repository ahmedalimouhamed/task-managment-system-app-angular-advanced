import { Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard-component/dashboard-component';
import { TaskList } from './features/tasks/task-list/task-list';
import { TaskForm } from './features/tasks/task-form/task-form';
import { TaskDetail } from './features/tasks/task-detail/task-detail';

export const routes: Routes = [
    {path: '', redirectTo:'/dashboard', pathMatch:'full'},
    {path: 'dashboard', component: DashboardComponent},
    {path: 'tasks', component: TaskList},
    {path: 'tasks/new', component: TaskForm},
    {path: 'tasks/:id', component: TaskDetail},
    {path: 'tasks/:id/edit', component:TaskForm},

    {path:'**', redirectTo: '/dashboard'}
];
