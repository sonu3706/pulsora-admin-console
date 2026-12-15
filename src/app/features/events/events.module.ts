import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { EventListComponent } from './event-list/event-list.component';
import { EventsRoutingModule } from './events-routing.module';

@NgModule({
  declarations: [EventListComponent],
  imports: [SharedModule, EventsRoutingModule]
})
export class EventsModule {}
