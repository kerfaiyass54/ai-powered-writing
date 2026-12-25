import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { WorkspaceNavbar } from '../../shared/components/workspace-navbar/workspace-navbar';
@Component({
  selector: 'app-admin-features',
  standalone: true,
  imports: [RouterOutlet, WorkspaceNavbar],
  templateUrl: './admin-features.html',
  styleUrl: './admin-features.css',
})
export class AdminFeatures {}
