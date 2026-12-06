import { isPlatformBrowser } from '@angular/common';

import { AfterViewInit, Component, Inject, PLATFORM_ID, signal } from '@angular/core';

import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-side-bar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './side-bar.component.html',
  styleUrl: './side-bar.component.css',
})
export class SideBarComponent implements AfterViewInit {
  activeMenu = signal<'diplomas' | 'account'>('diplomas');

  accountMenuOpen = signal(false);

  constructor(@Inject(PLATFORM_ID) private platformId: object) {}

  async ngAfterViewInit(): Promise<void> {
    if (isPlatformBrowser(this.platformId)) {
      const { initDrawers } = await import('flowbite');

      initDrawers();
    }
  }
  logout(): void {}
}
