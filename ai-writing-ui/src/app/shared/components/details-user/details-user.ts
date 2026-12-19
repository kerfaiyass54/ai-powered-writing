import { Component, input, output } from '@angular/core';
export interface UserDetail {
  label: string;
  value: string;
}
@Component({
  selector: 'app-details-user',
  templateUrl: './details-user.html',
  styleUrl: './details-user.css',
})
export class DetailsUser {
  name = input('User name');
  email = input('user@example.com');
  role = input('Member');
  avatarUrl = input('');
  status = input<'online' | 'away' | 'offline' | 'busy'>('online');
  bio = input('');
  details = input<UserDetail[]>([]);
  compact = input(false);
  maxHeight = input('16rem');
  profileClick = output<void>();
  actionClick = output<string>();
}
