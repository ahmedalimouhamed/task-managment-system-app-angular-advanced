import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TaskService } from './task-service';
import { TaskApiService } from './task-api-service';
import { NotificationService } from './notification-service';
import { Task } from '../../models/task';
import { of } from 'rxjs';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;
  let notificationService: jasmine.SpyObj<NotificationService>

  const mockTasks: Task[] = [
    {
      id: '1',
      title: 'Test Task 1',
      description: 'Test Description 1',
      priority: 'high',
      status: 'todo',
      dueDate: new Date('2024-12-31'),
      tags: ['work'],
      createdAt: new Date(),
      updatedAt: new Date(),
      completedAt: null
    },
    {
      id: '2',
      title: 'Test Task 2',
      description: 'Test Description 2',
      priority: 'low',
      status: 'completed',
      dueDate: null,
      tags: ['personal'],
      createdAt: new Date(),
      updatedAt: new Date(),
      completedAt: new Date()
    }
  ];


  beforeEach(() => {
    const notificationSpy = jasmine.createSpyObj('NotificationService', [
      'success', 'error', 'warning', 'info'
    ]);

    const taskApiSpy = jasmine.createSpyObj('TaskApiService', ['getAllTasks']);
    taskApiSpy.getAllTasks.and.returnValue(of(mockTasks)); // 'of' vient de rxjs

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        TaskService,
        { provide: TaskApiService, useValue: taskApiSpy },
        { provide: NotificationService, useValue: notificationSpy }
      ]
    });

    service = TestBed.inject(TaskService);
    notificationService = TestBed.inject(NotificationService) as jasmine.SpyObj<NotificationService>;

    httpMock = TestBed.inject(HttpTestingController);
  });



  afterEach(() => {
    httpMock.verify();
  })

  fit('should be created', () => {
    expect(service).toBeTruthy();
  });
});
