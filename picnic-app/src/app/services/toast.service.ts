import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private listeners: ((msg: string, type: 'success' | 'error') => void)[] = [];

  show(message: string, type: 'success' | 'error' = 'success') {
    this.listeners.forEach(fn => fn(message, type));
  }

  onToast(fn: (msg: string, type: 'success' | 'error') => void) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter(l => l !== fn);
    };
  }
}
