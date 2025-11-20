import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { io } from 'socket.io-client';

@Component({
  selector: 'app-quote-display',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './quote-display.component.html',
  styleUrl: './quote-display.component.css'
})
export class QuoteDisplayComponent implements OnInit, OnDestroy {
  currentDate: Date = new Date();
  quote: { text: string; author: string } = { text: '', author: '' };
  activeUsers: number = 0;
  requestsPerSecond: number = 0;
  private timerId: any;
  private socket: any;

  private quotes = [
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "Life is what happens when you're busy making other plans.", author: "John Lennon" },
    { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
    { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
    { text: "In the end, it's not the years in your life that count. It's the life in your years.", author: "Abraham Lincoln" },
    { text: "The purpose of our lives is to be happy.", author: "Dalai Lama" },
    { text: "Get busy living or get busy dying.", author: "Stephen King" },
    { text: "You only live once, but if you do it right, once is enough.", author: "Mae West" },
    { text: "Many of life's failures are people who did not realize how close they were to success when they gave up.", author: "Thomas A. Edison" },
    { text: "If you want to live a happy life, tie it to a goal, not to people or things.", author: "Albert Einstein" }
  ];

  ngOnInit(): void {
    this.updateTime();
    this.setRandomQuote();
    this.timerId = setInterval(() => this.updateTime(), 1000);

    // Connect to Socket.io
    // In production (k8s), the socket server is the same origin
    this.socket = io();

    this.socket.on('stats', (data: any) => {
      this.activeUsers = data.activeUsers;
      this.requestsPerSecond = data.requestsPerSecond;
    });
  }

  ngOnDestroy(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
    }
    if (this.socket) {
      this.socket.disconnect();
    }
  }

  private updateTime(): void {
    this.currentDate = new Date();
  }

  private setRandomQuote(): void {
    const index = Math.floor(Math.random() * this.quotes.length);
    this.quote = this.quotes[index];
  }
}
