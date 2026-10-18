import { Client } from 'orm/entities/leisure/Client';
import { Event } from 'orm/entities/leisure/Event';
import { EventRegistration } from 'orm/entities/leisure/EventRegistration';
import { Feedback } from 'orm/entities/leisure/Feedback';
import { Hall } from 'orm/entities/leisure/Hall';
import { HallRental } from 'orm/entities/leisure/HallRental';

import { CrudService } from './CrudService';

export const hallService = new CrudService<Hall>({
  resourceName: 'Hall',
  entity: Hall,
  relations: ['events'],
  scalarFields: ['name', 'capacity', 'description'],
  dateFields: [],
  foreignKeys: [],
});

export const clientService = new CrudService<Client>({
  resourceName: 'Client',
  entity: Client,
  relations: ['rentals'],
  scalarFields: ['full_name', 'email', 'phone'],
  dateFields: [],
  foreignKeys: [],
});

export const eventService = new CrudService<Event>({
  resourceName: 'Event',
  entity: Event,
  relations: ['hall', 'registrations', 'registrations.client', 'feedbacks'],
  scalarFields: ['name', 'type'],
  dateFields: ['start_datetime', 'end_datetime'],
  foreignKeys: [{ bodyField: 'hall_id', relationName: 'hall', entity: Hall }],
});

export const eventRegistrationService = new CrudService<EventRegistration>({
  resourceName: 'Event registration',
  entity: EventRegistration,
  relations: ['event', 'event.hall', 'client'],
  scalarFields: ['seats'],
  dateFields: [],
  foreignKeys: [
    { bodyField: 'event_id', relationName: 'event', entity: Event },
    { bodyField: 'client_id', relationName: 'client', entity: Client },
  ],
});

export const hallRentalService = new CrudService<HallRental>({
  resourceName: 'Hall rental',
  entity: HallRental,
  relations: ['hall', 'client'],
  scalarFields: ['total_cost', 'status'],
  dateFields: ['start_datetime', 'end_datetime'],
  foreignKeys: [
    { bodyField: 'hall_id', relationName: 'hall', entity: Hall },
    { bodyField: 'client_id', relationName: 'client', entity: Client },
  ],
});

export const feedbackService = new CrudService<Feedback>({
  resourceName: 'Feedback',
  entity: Feedback,
  relations: ['client', 'event', 'event.hall'],
  scalarFields: ['rating', 'comment'],
  dateFields: [],
  foreignKeys: [
    { bodyField: 'client_id', relationName: 'client', entity: Client },
    { bodyField: 'event_id', relationName: 'event', entity: Event },
  ],
});
