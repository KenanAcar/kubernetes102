import { Component } from '@angular/core';
import { QuoteDisplayComponent } from './quote-display/quote-display.component';

@Component({
  selector: 'app-root',
  imports: [QuoteDisplayComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'daily-quotes';
}
