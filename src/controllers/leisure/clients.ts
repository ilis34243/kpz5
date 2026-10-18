import { clientService } from 'services/leisure/definitions';

import { createCrudControllers } from './createCrudControllers';

export const { list, show, create, edit, destroy } = createCrudControllers(clientService);
