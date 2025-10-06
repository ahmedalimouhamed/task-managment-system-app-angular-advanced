import { Component, signal, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SeedService } from './core/services/seed-service';
import { HeaderComponent } from "./shared/components/header-component/header-component";
import { NavigationComponent } from "./shared/components/navigation-component/navigation-component";
import { NotificationComponent } from './shared/components/notification-component/notification-component';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet, 
    HeaderComponent, 
    NavigationComponent, 
    NotificationComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  private seedService = inject(SeedService);

  protected readonly title = signal('task-manager');

  ngOnInit(): void {
      this.seedService.seedSampleData
  }
}
