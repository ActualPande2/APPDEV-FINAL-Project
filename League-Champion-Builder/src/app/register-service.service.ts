import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface User {
  username: string;
  profileIcon: number;
  favoriteChampions: string[]; 
  builds: any[];
}

@Injectable({
  providedIn: 'root'
})
export class RegisterServiceService {
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;

  constructor() {
    const storedUser = localStorage.getItem('currentUser');
    this.currentUserSubject = new BehaviorSubject<User | null>(
      storedUser ? JSON.parse(storedUser) : null
    );
    this.currentUser = this.currentUserSubject.asObservable();
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  login(username: string, password: string): boolean {
    
    const users = this.getUsers();
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
      let userToStore = { ...user };
      delete userToStore.password;
      

      if (userToStore.favoriteChampions && !Array.isArray(userToStore.favoriteChampions)) {
        userToStore.favoriteChampions = ['', '', ''];
      }
      
      if (!userToStore.favoriteChampions) {
        userToStore.favoriteChampions = ['', '', ''];
      }
      
      localStorage.setItem('currentUser', JSON.stringify(userToStore));
      this.currentUserSubject.next(userToStore);
      return true;
    }
    return false;
  }

  register(username: string, password: string): boolean {
    if (username.includes(' ')) {
      return false;
    }

    const users = this.getUsers();
    
    if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
      return false;
    }

    const newUser = {
      username,
      password,
      profileIcon: 29, 
      favoriteChampions: ['', '', ''], 
      builds: []
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    return true;
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }


  isUsernameAvailable(newUsername: string, currentUsername?: string): boolean {
    
    if (newUsername.includes(' ')) {
      return false;
    }

    const users = this.getUsers();
    

    if (currentUsername && newUsername.toLowerCase() === currentUsername.toLowerCase()) {
      return true;
    }
    
    return !users.find(u => u.username.toLowerCase() === newUsername.toLowerCase());
  }

  updateProfile(updates: Partial<User>): void {
    const currentUser = this.currentUserValue;
    if (currentUser) {
      const updatedUser = { ...currentUser, ...updates };
      
      const users = this.getUsers();
      const userIndex = users.findIndex(u => u.username === currentUser.username);
      if (userIndex !== -1) {
        if (updates.username) {
          users[userIndex].username = updates.username;
        }
        
        Object.keys(updates).forEach(key => {
          users[userIndex][key] = (updates as any)[key];
        });
        
        localStorage.setItem('users', JSON.stringify(users));
      }

      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      this.currentUserSubject.next(updatedUser);
    }
  }

  private getUsers(): any[] {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
  }
}