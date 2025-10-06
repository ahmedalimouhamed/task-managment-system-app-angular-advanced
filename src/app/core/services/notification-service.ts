import { Injectable, signal } from '@angular/core';

export interface Notification{
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSignal = signal<Notification[]>([]);
  public notifications = this.notificationsSignal.asReadonly();

  show(notification: Omit<Notification, 'id' | 'timestamp'>):void{
    const newNotification: Notification = {
      ...notification,
      id: this.generateId(),
      timestamp: new Date(),
      duration: notification.duration || 5000
    };

    this.notificationsSignal.update(notifications => [...notifications, newNotification]);

    if(newNotification.duration! > 0){
      setTimeout(() => {
        this.remove(newNotification.id);
      }, newNotification.duration)
    }
  }

  success(title: string, message: string, duration?:number):void{
    this.show({type: 'success', title, message, duration});
  }

  error(title: string, message: string, duration?:number):void{
    this.show({type: 'error', title, message, duration});
  }

  warning(title: string, message: string, duration?:number):void{
    this.show({type: 'warning', title, message, duration});
  }

  info(title: string, message: string, duration?:number):void{
    this.show({type: 'info', title, message, duration});
  }

  remove(id: string): void{
    this.notificationsSignal.update(notifications => 
      notifications.filter(notification => notification.id !== id)
    );
  }

  clearAll(): void{
    this.notificationsSignal.set([])
  }

  private generateId(): string{
    return Math.random().toString(36).substr(2, 9);
  }
}
