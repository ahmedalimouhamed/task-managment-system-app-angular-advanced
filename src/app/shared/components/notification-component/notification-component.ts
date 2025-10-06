import { Component, inject } from '@angular/core';
import { NotificationService } from '../../../core/services/notification-service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-notification-component',
  imports: [
    CommonModule
  ],
  templateUrl: './notification-component.html',
  styleUrl: './notification-component.scss'
})
export class NotificationComponent {
  private notificationService = inject(NotificationService);

  notifications = this.notificationService.notifications;
  
  removeNotification(id: string): void{
    this.notificationService.remove(id);
  }

  getNotification(type: string): string{
    switch (type) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      default: return '💬';
    }
  }

  getNotificationClass(type: string): string{
    return `notificatio-${type}`
  }
}
