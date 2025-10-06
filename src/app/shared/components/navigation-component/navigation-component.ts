import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-navigation-component',
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './navigation-component.html',
  styleUrl: './navigation-component.scss'
})
export class NavigationComponent {
    navItems = [
      { path: '/dashboard', icon: '📊', label: 'Tableau de Bord', exact: true },
      { path: '/tasks', icon: '📋', label: 'Toutes les Tâches' },
      { path: '/tasks/new', icon: '➕', label: 'Nouvelle Tâche' }
    ];

    isActive(path: string, exact:boolean = false){
      const currentPath = window.location.pathname;
      return exact ? currentPath === path : currentPath.startsWith(path);
    }
}
