import { Component, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AdminSidebarComponent } from '../../../features/admin-dashboard/admin-sidebar/admin-sidebar.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, AdminSidebarComponent],
  templateUrl: './admin-layout.component.html',
})
export class AdminLayoutComponent {
  sidebar = viewChild.required(AdminSidebarComponent);
}
