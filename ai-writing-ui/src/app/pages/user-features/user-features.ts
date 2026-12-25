import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { WorkspaceNavbar } from '../../shared/components/workspace-navbar/workspace-navbar';
@Component({
  selector: 'app-user-features',
  standalone: true,
  imports: [RouterOutlet, WorkspaceNavbar],
  templateUrl: './user-features.html',
  styleUrl: './user-features.css',
})
export class UserFeatures {}
