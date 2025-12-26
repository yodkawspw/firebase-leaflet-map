import { Component, signal } from '@angular/core';
// import { RouterOutlet } from '@angular/router';
import { MapComponent } from './map.component/map.component';

@Component({
  selector: 'app-root',
  template: '<app-firebase/>',
  imports: [MapComponent],
})
export class App {
  protected readonly title = signal('firebase-app');
}
