import React, { useState, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Plus, X, Bell, Users, LogOut, Bookmark, TrendingUp, Copy, Edit2, Trash2, Clock } from 'lucide-react';

type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

interface Employee {
  id: string;
  name: string;
  position: string;
  avatar: string;
  color: string;
}

interface Task {
  id: string;
  title: string;
  employeeId: string;
  date: string;
  startTime: string;
  endTime: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  description: string;
  completed: boolean;
  createdBy?: string;
}

interface Template {
  id: string;
  title: string;
  description: string;
  duration: number;
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

interface Notification {
  id: string;
  employeeId: string;
  taskId: string;
  message: string;
  date: string;
  read: boolean;
}

const COLORS = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
  '#EC4899', '#14B8A6', '#F97316', '#06B6D4', '#84CC16'
];

const PRIORITY_COLORS = {
  low: { bg: 'bg-green-100', border: 'border-green-500', text: 'text-green-700', color: '#10B981' },
  medium: { bg: 'bg-yellow-100', border: 'border-yellow-500', text: 'text-yellow-700', color: '#F59E0B' },
  high: { bg: 'bg-orange-100', border: 'border-orange-500', text: 'text-orange-700', color: '#F97316' },
  urgent: { bg: 'bg-red-100', border: 'border-red-500', text: 'text-red-700', color: '#EF4444' }
};

interface TaskFormData {
  title: string;
  employeeId: string;
  date: string;
  startTime: string;
  endTime: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  description: string;
  completed: boolean;
}

interface TemplateFormData {
  title: string;
  description: string;
  duration: number;
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

const TeamFlow = () => {
  const [currentUser, setCurrentUser] = useState<Employee | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedEmployee, setSelectedEmployee] = useState<string>('all');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showTemplateListModal, setShowTemplateListModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [taskForm, setTaskForm] = useState<TaskFormData>({
    title: '',
    employeeId: '',
    date: '',
    startTime: '09:00',
    endTime: '10:00',
    priority: 'medium',
    description: '',
    completed: false
  });
  const [employeeForm, setEmployeeForm] = useState({
    name: '',
    position: ''
  });
  const [templateForm, setTemplateForm] = useState<TemplateFormData>({
    title: '',
    description: '',
    duration: 60,
    priority: 'medium'
  });

  useEffect(() => {
    const savedEmployees = localStorage.getItem('teamflow_employees');
    const savedTasks = localStorage.getItem('teamflow_tasks');
    const savedTemplates = localStorage.getItem('teamflow_templates');
    const savedNotifications = localStorage.getItem('teamflow_notifications');
    
    if (savedEmployees) setEmployees(JSON.parse(savedEmployees));
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedTemplates) setTemplates(JSON.parse(savedTemplates));
    if (savedNotifications) setNotifications(JSON.parse(savedNotifications));
  }, []);

  useEffect(() => {
    localStorage.setItem('teamflow_employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('teamflow_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('teamflow_templates', JSON.stringify(templates));
  }, [templates]);

  useEffect(() => {
    localStorage.setItem('teamflow_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const generateAvatar = (name: string): string => {
    const parts = name.trim().split(' ');
    const initials = parts.length > 1 
      ? parts[0][0] + parts[1][0] 
      : parts[0].substring(0, 2);
    return initials.toUpperCase();
  };

  const getEmployeeColor = (index: number): string => {
    return COLORS[index % COLORS.length];
  };

  const addEmployee = () => {
    if (!employeeForm.name.trim()) return;
    
    const newEmployee = {
      id: Date.now().toString(),
      name: employeeForm.name,
      position: employeeForm.position || 'Сотрудник',
      avatar: generateAvatar(employeeForm.name),
      color: getEmployeeColor(employees.length)
    };
    
    setEmployees([...employees, newEmployee]);
    setEmployeeForm({ name: '', position: '' });
    setShowEmployeeModal(false);
    
    if (!currentUser) {
      setCurrentUser(newEmployee);
    }
  };

  const deleteEmployee = (id: string) => {
    setEmployees(employees.filter(e => e.id !== id));
    setTasks(tasks.filter(t => t.employeeId !== id));
    if (selectedEmployee === id) setSelectedEmployee('all');
    if (currentUser?.id === id) setCurrentUser(null);
  };

  const addTask = () => {
    if (!taskForm.title.trim() || !taskForm.employeeId) return;
    
    const task: Task = {
      id: Date.now().toString(),
      ...taskForm,
      createdBy: currentUser?.id
    };
    
    if (editingTask) {
      setTasks(tasks.map(t => t.id === editingTask.id ? { ...task, id: editingTask.id } : t));
    } else {
      setTasks([...tasks, task]);
      
      if (taskForm.employeeId !== currentUser?.id) {
        const notification = {
          id: Date.now().toString(),
          employeeId: taskForm.employeeId,
          taskId: task.id,
          message: `${currentUser?.name} назначил вам задачу: ${taskForm.title}`,
          date: new Date().toISOString(),
          read: false
        };
        setNotifications([...notifications, notification]);
      }
    }
    
    setShowTaskModal(false);
    setEditingTask(null);
    resetTaskForm();
  };

  const resetTaskForm = () => {
    setTaskForm({
      title: '',
      employeeId: currentUser?.id || '',
      date: formatDate(new Date()),
      startTime: '09:00',
      endTime: '10:00',
      priority: 'medium',
      description: '',
      completed: false
    });
  };

  const openTaskModal = (task: Task | null = null) => {
    if (task) {
      setEditingTask(task);
      setTaskForm(task);
    } else {
      resetTaskForm();
    }
    setShowTaskModal(true);
  };

  const deleteTask = () => {
    if (editingTask) {
      setTasks(tasks.filter(t => t.id !== editingTask.id));
      setShowTaskModal(false);
      setEditingTask(null);
    }
  };

  const addTemplate = () => {
    if (!templateForm.title.trim()) return;
    
    const template: Template = {
      id: Date.now().toString(),
      ...templateForm
    };
    
    if (editingTemplate) {
      setTemplates(templates.map(t => t.id === editingTemplate.id ? { ...template, id: editingTemplate.id } : t));
    } else {
      setTemplates([...templates, template]);
    }
    
    setShowTemplateModal(false);
    setEditingTemplate(null);
    setTemplateForm({ title: '', description: '', duration: 60, priority: 'medium' });
  };

  const useTemplate = (template: Template) => {
    const startParts = taskForm.startTime.split(':');
    const startMinutes = parseInt(startParts[0]) * 60 + parseInt(startParts[1]);
    const endMinutes = startMinutes + template.duration;
    const endHours = Math.floor(endMinutes / 60);
    const endMins = endMinutes % 60;
    
    setTaskForm({
      ...taskForm,
      title: template.title,
      description: template.description,
      priority: template.priority,
      endTime: `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`
    });
    setShowTemplateListModal(false);
    setShowTaskModal(true);
  };

  const deleteTemplate = (id: string) => {
    setTemplates(templates.filter(t => t.id !== id));
  };

  const markNotificationRead = (id: string) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const getEmployeeEfficiency = (employeeId: string) => {
    const employeeTasks = tasks.filter(t => t.employeeId === employeeId);
    if (employeeTasks.length === 0) return 0;
    const completed = employeeTasks.filter(t => t.completed).length;
    return Math.round((completed / employeeTasks.length) * 100);
  };

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const navigateDate = (direction: number) => {
    const newDate = new Date(currentDate);
    if (viewMode === 'day') {
      newDate.setDate(newDate.getDate() + direction);
    } else if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() + (direction * 7));
    } else {
      newDate.setMonth(newDate.getMonth() + direction);
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getWeekDates = (date: Date) => {
    const curr = new Date(date);
    const first = curr.getDate() - curr.getDay() + 1;
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(curr);
      day.setDate(first + i);
      dates.push(day);
    }
    return dates;
  };

  const getMonthDates = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - (startDate.getDay() === 0 ? 6 : startDate.getDay() - 1));
    
    const dates = [];
    const current = new Date(startDate);
    while (current <= lastDay || dates.length % 7 !== 0) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return dates;
  };

  const getTasksForDate = (date: Date, employeeId: string | null = null) => {
    const dateStr = formatDate(date);
    return tasks.filter(t => {
      const matchDate = t.date === dateStr;
      const matchEmployee = employeeId ? t.employeeId === employeeId : true;
      return matchDate && matchEmployee;
    });
  };

  const getTaskPosition = (startTime: string) => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const totalMinutes = (hours - 8) * 60 + minutes;
    return (totalMinutes / 30) * 60;
  };

  const getTaskHeight = (startTime: string, endTime: string) => {
    const [startHours, startMinutes] = startTime.split(':').map(Number);
    const [endHours, endMinutes] = endTime.split(':').map(Number);
    const duration = (endHours * 60 + endMinutes) - (startHours * 60 + startMinutes);
    return (duration / 30) * 60;
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (!currentUser && employees.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Calendar className="w-12 h-12 text-blue-600" />
              <h1 className="text-5xl font-bold text-gray-800">TeamFlow</h1>
            </div>
            <p className="text-xl text-gray-600">Выберите свой профиль или создайте новый</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {employees.map((emp) => (
              <div
                key={emp.id}
                onClick={() => setCurrentUser(emp)}
                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer"
              >
                <div
                  className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold"
                  style={{ backgroundColor: emp.color }}
                >
                  {emp.avatar}
                </div>
                <h3 className="text-xl font-semibold text-center mb-1">{emp.name}</h3>
                <p className="text-gray-500 text-center">{emp.position}</p>
              </div>
            ))}
          </div>
          
          <div className="text-center">
            <button
              onClick={() => setShowEmployeeModal(true)}
              className="px-8 py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-semibold text-lg shadow-lg"
            >
              <Plus className="w-5 h-5 inline mr-2" />
              Создать нового сотрудника
            </button>
          </div>
        </div>

        {showEmployeeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
              <h2 className="text-2xl font-bold mb-6">Новый сотрудник</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Имя и фамилия *</label>
                  <input
                    type="text"
                    value={employeeForm.name}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Иван Петров"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Должность</label>
                  <input
                    type="text"
                    value={employeeForm.position}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, position: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Менеджер"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowEmployeeModal(false)}
                  className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Отмена
                </button>
                <button
                  onClick={addEmployee}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Добавить сотрудника
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Calendar className="w-12 h-12 text-blue-600" />
              <h1 className="text-5xl font-bold text-gray-800">TeamFlow</h1>
            </div>
            <p className="text-xl text-gray-600">Выберите свой профиль</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {employees.map((emp) => (
              <div
                key={emp.id}
                onClick={() => setCurrentUser(emp)}
                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer"
              >
                <div
                  className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold"
                  style={{ backgroundColor: emp.color }}
                >
                  {emp.avatar}
                </div>
                <h3 className="text-xl font-semibold text-center mb-1">{emp.name}</h3>
                <p className="text-gray-500 text-center">{emp.position}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const renderMonthView = () => {
    const dates = getMonthDates(currentDate);
    const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    
    return (
      <div className="bg-white rounded-xl shadow-lg p-4">
        <div className="grid grid-cols-7 gap-2 mb-2">
          {weekDays.map(day => (
            <div key={day} className="text-center font-semibold text-gray-600 py-2">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {dates.map((date, idx) => {
            const dateStr = formatDate(date);
            const isToday = dateStr === formatDate(new Date());
            const isCurrentMonth = date.getMonth() === currentDate.getMonth();
            const dateTasks = getTasksForDate(date, selectedEmployee === 'all' ? null : selectedEmployee);
            
            return (
              <div
                key={idx}
                className={`min-h-32 border rounded-lg p-2 ${
                  isToday ? 'border-blue-500 border-2' : 'border-gray-200'
                } ${!isCurrentMonth ? 'bg-gray-50' : 'bg-white'}`}
              >
                <div className="flex justify-between items-start">
                  <div className={`text-sm font-semibold ${isToday ? 'text-blue-600' : 'text-gray-700'}`}>
                    {date.getDate()}
                  </div>
                  {isCurrentMonth && (
                    <button
                      onClick={() => {
                        setTaskForm({
                          ...taskForm,
                          date: dateStr,
                          employeeId: currentUser.id
                        });
                        setShowTaskModal(true);
                      }}
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      <Plus className="w-4 h-4 text-gray-500" />
                    </button>
                  )}
                </div>
                <div className="space-y-1 mt-1">
                  {dateTasks.slice(0, 3).map(task => {
                    const employee = employees.find(e => e.id === task.employeeId);
                    return (
                      <div
                        key={task.id}
                        onClick={() => openTaskModal(task)}
                        className="text-xs p-1 rounded cursor-pointer hover:opacity-80 transition-opacity"
                        style={{ 
                          backgroundColor: employee?.color + '20', 
                          borderLeft: `3px solid ${employee?.color}` 
                        }}
                      >
                        <div className={task.completed ? 'line-through opacity-60' : ''}>
                          {task.title}
                        </div>
                        <div className="text-gray-600">{task.startTime} - {task.endTime}</div>
                      </div>
                    );
                  })}
                  {dateTasks.length > 3 && (
                    <div 
                      className="text-xs text-gray-500 text-center cursor-pointer hover:bg-gray-50 rounded py-1"
                      onClick={() => {
                        setCurrentDate(date);
                        setViewMode('day');
                      }}
                    >
                      +{dateTasks.length - 3} еще
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderTimelineView = () => {
    const dates = viewMode === 'week' ? getWeekDates(currentDate) : [currentDate];
    const hours = Array.from({ length: 25 }, (_, i) => {
      const h = Math.floor(i/2) + 8;
      const m = i % 2 === 0 ? '00' : '30';
      return `${h.toString().padStart(2, '0')}:${m}`;
    });

    const employeesToShow = selectedEmployee === 'all' 
      ? employees 
      : employees.filter(e => e.id === selectedEmployee);

    return (
      <div className="bg-white rounded-xl shadow-lg p-4 overflow-x-auto">
        <div className="flex gap-2">
          <div className="w-20 flex-shrink-0">
            <div className="h-24"></div>
            {hours.map(time => (
              <div key={time} className="h-[60px] flex items-start justify-end pr-2 text-xs text-gray-500">
                {time.endsWith(':00') ? time : ''}
              </div>
            ))}
          </div>

          {dates.map(date => (
            <React.Fragment key={formatDate(date)}>
              {employeesToShow.map(employee => {
                const efficiency = getEmployeeEfficiency(employee.id);
                const dateTasks = getTasksForDate(date, employee.id);

                return (
                  <div key={`${formatDate(date)}-${employee.id}`} className="flex-1 min-w-[200px]">
                    <div className="h-24 border-b-2 pb-2 mb-2">
                      <div className="flex items-center gap-2 mb-1">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                          style={{ backgroundColor: employee.color }}
                        >
                          {employee.avatar}
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-sm">{employee.name}</div>
                          {viewMode === 'week' && (
                            <div className="text-xs text-gray-500">
                              {date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-xs">
                        <TrendingUp className="w-3 h-3 text-green-500" />
                        <span className="text-gray-600">{efficiency}%</span>
                      </div>
                    </div>

                    <div className="relative border-l border-gray-200">
                      {hours.map((_, idx) => (
                        <div key={idx} className="h-[60px] border-b border-gray-100"></div>
                      ))}
                      
                      {dateTasks.map(task => {
                        const top = getTaskPosition(task.startTime);
                        const height = getTaskHeight(task.startTime, task.endTime);
                        
                        return (
                          <div
                            key={task.id}
                            onClick={() => openTaskModal(task)}
                            className="absolute left-1 right-1 rounded-lg p-2 cursor-pointer hover:opacity-90 transition-opacity"
                            style={{
                              top: `${top}px`,
                              height: `${height}px`,
                              backgroundColor: employee.color + '20',
                              borderLeft: `4px solid ${employee.color}`,
                              opacity: task.completed ? 0.5 : 1
                            }}
                          >
                            <div className={`font-semibold text-xs ${task.completed ? 'line-through' : ''}`}>
                              {task.title}
                            </div>
                            <div className="text-xs text-gray-600">
                              {task.startTime} - {task.endTime}
                            </div>
                            <div className="absolute top-2 right-2">
                              <div
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: PRIORITY_COLORS[task.priority].color }}
                              ></div>
                            </div>
                            {height > 80 && task.description && (
                              <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                                {task.description}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Calendar className="w-8 h-8 text-blue-600" />
                <span className="text-2xl font-bold text-gray-800">TeamFlow</span>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigateDate(-1)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={goToToday}
                  className="px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors font-medium"
                >
                  Сегодня
                </button>
                <button
                  onClick={() => navigateDate(1)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <span className="ml-4 font-semibold text-lg">
                  {viewMode === 'month' && currentDate.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}
                  {viewMode === 'week' && `${getWeekDates(currentDate)[0].toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })} - ${getWeekDates(currentDate)[6].toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })}`}
                  {viewMode === 'day' && currentDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                  style={{ backgroundColor: currentUser.color }}
                >
                  {currentUser.avatar}
                </div>
                <span className="font-medium">{currentUser.name}</span>
              </div>

              <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('day')}
                  className={`px-3 py-1 rounded transition-colors ${viewMode === 'day' ? 'bg-white shadow' : 'hover:bg-gray-200'}`}
                >
                  День
                </button>
                <button
                  onClick={() => setViewMode('week')}
                  className={`px-3 py-1 rounded transition-colors ${viewMode === 'week' ? 'bg-white shadow' : 'hover:bg-gray-200'}`}
                >
                  Неделя
                </button>
                <button
                  onClick={() => setViewMode('month')}
                  className={`px-3 py-1 rounded transition-colors ${viewMode === 'month' ? 'bg-white shadow' : 'hover:bg-gray-200'}`}
                >
                  Месяц
                </button>
              </div>

              <button
                onClick={() => setShowTemplateListModal(true)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Шаблоны"
              >
                <Bookmark className="w-5 h-5" />
              </button>

              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative"
                title="Уведомления"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setShowEmployeeModal(true)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Добавить сотрудника"
              >
                <Users className="w-5 h-5" />
              </button>

              <button
                onClick={() => openTaskModal()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Новая задача
              </button>

              <button
                onClick={() => setCurrentUser(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Выход"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            <button
              onClick={() => setSelectedEmployee('all')}
              className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                selectedEmployee === 'all' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              Все сотрудники
            </button>
            {employees.map(emp => {
              const efficiency = getEmployeeEfficiency(emp.id);
              return (
                <button
                  key={emp.id}
                  onClick={() => setSelectedEmployee(emp.id)}
                  className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors flex items-center gap-2 relative ${
                    selectedEmployee === emp.id 
                      ? 'text-white' 
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                  style={selectedEmployee === emp.id ? { backgroundColor: emp.color } : {}}
                >
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: emp.color }}
                  >
                    {emp.avatar}
                  </div>
                  <span>{emp.name}</span>
                  <span className="text-xs opacity-75">({efficiency}%)</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteEmployee(emp.id);
                    }}
                    className="ml-1 p-1 hover:bg-black hover:bg-opacity-20 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {viewMode === 'month' ? renderMonthView() : renderTimelineView()}
      </div>

      {showNotifications && (
        <div className="fixed right-4 top-20 w-96 bg-white rounded-xl shadow-2xl max-h-[600px] overflow-y-auto z-50">
          <div className="sticky top-0 bg-white border-b px-4 py-3 font-semibold">
            Уведомления
          </div>
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              Нет уведомлений
            </div>
          ) : (
            <div>
              {notifications.map(notif => {
                const employee = employees.find(e => e.id === notif.employeeId);
                const task = tasks.find(t => t.id === notif.taskId);
                return (
                  <div
                    key={notif.id}
                    onClick={() => {
                      markNotificationRead(notif.id);
                      if (task) openTaskModal(task);
                    }}
                    className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                      !notif.read ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {employee && (
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                          style={{ backgroundColor: employee.color }}
                        >
                          {employee.avatar}
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="text-sm mb-1">{notif.message}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(notif.date).toLocaleString('ru-RU')}
                        </p>
                        {task && (
                          <div className="mt-2 text-xs text-gray-600">
                            <Clock className="w-3 h-3 inline mr-1" />
                            {task.date} {task.startTime} - {task.endTime}
                          </div>
                        )}
                      </div>
                      {!notif.read && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2"></div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {showTaskModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6">
              {editingTask ? 'Редактировать задачу' : 'Новая задача'}
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Название задачи *</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={taskForm.title}
                    onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                    className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Введите название"
                  />
                  <button
                    onClick={() => {
                      setShowTaskModal(false);
                      setShowTemplateListModal(true);
                    }}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
                    title="Выбрать из шаблонов"
                  >
                    <Bookmark className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Сотрудник *</label>
                <select
                  value={taskForm.employeeId}
                  onChange={(e) => setTaskForm({ ...taskForm, employeeId: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="">Выберите сотрудника</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Дата *</label>
                  <input
                    type="date"
                    value={taskForm.date}
                    onChange={(e) => setTaskForm({ ...taskForm, date: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Время начала *</label>
                  <input
                    type="time"
                    value={taskForm.startTime}
                    onChange={(e) => setTaskForm({ ...taskForm, startTime: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Время конца *</label>
                  <input
                    type="time"
                    value={taskForm.endTime}
                    onChange={(e) => setTaskForm({ ...taskForm, endTime: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Приоритет</label>
                <div className="grid grid-cols-4 gap-2">
                  {Object.entries(PRIORITY_COLORS).map(([key, value]) => (
                    <button
                      key={key}
                      onClick={() => setTaskForm({ 
                        ...taskForm, 
                        priority: key as TaskPriority 
                      })}
                      className={`px-4 py-3 rounded-lg border-2 transition-all ${
                        taskForm.priority === key 
                          ? `${value.border} ${value.bg}` 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`font-medium text-sm ${taskForm.priority === key ? value.text : 'text-gray-600'}`}>
                        {key === 'low' && 'Низкий'}
                        {key === 'medium' && 'Средний'}
                        {key === 'high' && 'Высокий'}
                        {key === 'urgent' && 'Срочный'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Описание</label>
                <textarea
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                  placeholder="Добавьте описание задачи"
                />
              </div>

              {!editingTask && (
                <button
                  onClick={() => {
                    setTemplateForm({
                      title: taskForm.title,
                      description: taskForm.description,
                      duration: (() => {
                        const [startH, startM] = taskForm.startTime.split(':').map(Number);
                        const [endH, endM] = taskForm.endTime.split(':').map(Number);
                        return (endH * 60 + endM) - (startH * 60 + startM);
                      })(),
                      priority: taskForm.priority
                    });
                    setShowTaskModal(false);
                    setShowTemplateModal(true);
                  }}
                  className="w-full px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors text-gray-600 hover:text-blue-600"
                >
                  <Bookmark className="w-4 h-4 inline mr-2" />
                  Сохранить как шаблон
                </button>
              )}
            </div>

            <div className="flex items-center justify-between mt-6 gap-3">
              <div>
                {editingTask && (
                  <button
                    onClick={deleteTask}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Удалить
                  </button>
                )}
              </div>
              <div className="flex items-center gap-3">
                {editingTask && (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={taskForm.completed}
                      onChange={(e) => setTaskForm({ ...taskForm, completed: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">Отметить как выполненную</span>
                  </label>
                )}
                <button
                  onClick={() => {
                    setShowTaskModal(false);
                    setEditingTask(null);
                  }}
                  className="px-6 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Отмена
                </button>
                <button
                  onClick={addTask}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editingTask ? 'Сохранить' : 'Создать задачу'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showEmployeeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h2 className="text-2xl font-bold mb-6">Новый сотрудник</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Имя и фамилия *</label>
                <input
                  type="text"
                  value={employeeForm.name}
                  onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Иван Петров"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Должность</label>
                <input
                  type="text"
                  value={employeeForm.position}
                  onChange={(e) => setEmployeeForm({ ...employeeForm, position: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Менеджер"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowEmployeeModal(false)}
                className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                Отмена
              </button>
              <button
                onClick={addEmployee}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Добавить сотрудника
              </button>
            </div>
          </div>
        </div>
      )}

      {showTemplateListModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-4xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Шаблоны задач</h2>
              <button
                onClick={() => {
                  setShowTemplateListModal(false);
                  setShowTemplateModal(true);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4 inline mr-2" />
                Создать шаблон
              </button>
            </div>

            {templates.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Bookmark className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Нет сохраненных шаблонов</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {templates.map(template => (
                  <div key={template.id} className="border rounded-xl p-4 hover:shadow-lg transition-shadow">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-lg">{template.title}</h3>
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: PRIORITY_COLORS[template.priority].color }}
                      ></div>
                    </div>
                    {template.description && (
                      <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                    )}
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                      <Clock className="w-4 h-4" />
                      <span>{template.duration} мин</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => useTemplate(template)}
                        className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                      >
                        <Copy className="w-4 h-4 inline mr-1" />
                        Использовать
                      </button>
                      <button
                        onClick={() => {
                          setEditingTemplate(template);
                          setTemplateForm(template);
                          setShowTemplateListModal(false);
                          setShowTemplateModal(true);
                        }}
                        className="px-3 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteTemplate(template.id)}
                        className="px-3 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 text-right">
              <button
                onClick={() => setShowTemplateListModal(false)}
                className="px-6 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}

      {showTemplateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-xl w-full shadow-2xl">
            <h2 className="text-2xl font-bold mb-6">
              {editingTemplate ? 'Редактировать шаблон' : 'Новый шаблон'}
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Название шаблона *</label>
                <input
                  type="text"
                  value={templateForm.title}
                  onChange={(e) => setTemplateForm({ ...templateForm, title: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Введите название"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Описание</label>
                <textarea
                  value={templateForm.description}
                  onChange={(e) => setTemplateForm({ ...templateForm, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                  placeholder="Добавьте описание"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Длительность (мин) *</label>
                <input
                  type="number"
                  step="15"
                  min="15"
                  value={templateForm.duration}
                  onChange={(e) => setTemplateForm({ ...templateForm, duration: parseInt(e.target.value) || 15 })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Приоритет</label>
                <div className="grid grid-cols-4 gap-2">
                  {Object.entries(PRIORITY_COLORS).map(([key, value]) => (
                    <button
                      key={key}
                      onClick={() => setTemplateForm({ 
                        ...templateForm, 
                        priority: key as TaskPriority 
                      })}
                      className={`px-4 py-3 rounded-lg border-2 transition-all ${
                        templateForm.priority === key 
                          ? `${value.border} ${value.bg}` 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`font-medium text-sm ${templateForm.priority === key ? value.text : 'text-gray-600'}`}>
                        {key === 'low' && 'Низкий'}
                        {key === 'medium' && 'Средний'}
                        {key === 'high' && 'Высокий'}
                        {key === 'urgent' && 'Срочный'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6 justify-end">
              <button
                onClick={() => {
                  setShowTemplateModal(false);
                  setEditingTemplate(null);
                  setTemplateForm({ title: '', description: '', duration: 60, priority: 'medium' });
                }}
                className="px-6 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                Отмена
              </button>
              <button
                onClick={addTemplate}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {editingTemplate ? 'Сохранить' : 'Создать шаблон'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamFlow;