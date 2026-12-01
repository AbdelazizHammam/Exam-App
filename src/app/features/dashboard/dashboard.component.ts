import { Component, inject, OnInit, signal } from '@angular/core';
import { SideBarComponent } from '../../shared/components/side-bar/side-bar.component';
import { CardComponent } from '../../shared/components/card/card.component';
import { DiplomasService } from '../../core/services/diplomas/diplomas.service';

@Component({
  imports: [SideBarComponent, CardComponent],
  selector: 'app-dashboard',
  styleUrl: './dashboard.component.css',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent {
  
}
