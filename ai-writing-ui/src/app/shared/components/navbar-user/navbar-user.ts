import { Component, input, output } from '@angular/core';
export interface UserMenuItem {
  id: string;
  label: string;
  icon?: string;
  danger?: boolean;
  disabled?: boolean;
}
@Component({
  selector: 'app-navbar-user',
  templateUrl: './navbar-user.html',
  styleUrl: './navbar-user.css',
})
export class NavbarUser {
  name = input('Alex Morgan');
  email = input('alex@example.com');
  avatarUrl = input('');
  role = input('');
  status = input<'online' | 'away' | 'offline'>('online');
  menuItems = input<UserMenuItem[]>([
    { id: 'profile', label: 'Profile', icon: 'user' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
    { id: 'logout', label: 'Sign out', icon: 'logout', danger: true },
  ]);
  compact = input(false);
  showEmail = input(true);
  menuAction = output<string>();
  profileClick = output<void>();
  menuOpen = false;
  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }
  choose(item: UserMenuItem): void {
    if (item.disabled) return;
    this.menuAction.emit(item.id);
    this.menuOpen = false;
  }
}
