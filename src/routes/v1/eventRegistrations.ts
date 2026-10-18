import { Router } from 'express';

import { create, destroy, edit, list, show } from 'controllers/leisure/eventRegistrations';
import {
  validateCreateEventRegistrationDto,
  validateUpdateEventRegistrationDto,
} from 'dtos/leisure/eventRegistration.dto';
import { validateDto } from 'middleware/validation/leisure/validateDto';

const router = Router();

router.get('/', list);

router.get('/:id([0-9]+)', show);

router.post('/', [validateDto(validateCreateEventRegistrationDto, 'Create', 'Event registration')], create);

router.patch('/:id([0-9]+)', [validateDto(validateUpdateEventRegistrationDto, 'Update', 'Event registration')], edit);

router.delete('/:id([0-9]+)', destroy);

export default router;
