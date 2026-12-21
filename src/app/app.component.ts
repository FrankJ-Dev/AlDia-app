import { Component, OnInit } from '@angular/core';
import { NetworkService } from './core/services/network.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  constructor(private readonly network: NetworkService) {}

  ngOnInit(): void {
    void this.network.start();
  }
}
