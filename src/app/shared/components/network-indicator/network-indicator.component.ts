import { Component } from '@angular/core';
import { NetworkService } from '../../../core/services/network.service';

@Component({
  selector: 'app-network-indicator',
  templateUrl: './network-indicator.component.html',
  styleUrls: ['./network-indicator.component.scss'],
  standalone: false,
})
export class NetworkIndicatorComponent {
  readonly status$ = this.network.status$;

  constructor(private readonly network: NetworkService) {}
}
