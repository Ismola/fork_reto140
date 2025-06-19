import { Component } from '@angular/core';

declare var bootstrap: any; // Importante para usar Offcanvas de Bootstrap

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  closeOffcanvas() {
    const offcanvas = document.querySelector('.offcanvas.show');
    if (offcanvas) {
      bootstrap.Offcanvas.getInstance(offcanvas)?.hide();
    }
  }
}
