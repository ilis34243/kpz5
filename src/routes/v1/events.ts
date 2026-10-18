import { Router } from 'express';

import { create, destroy, edit, list, show } from 'controllers/leisure/events';
import { validateCreateEventDto, validateUpdateEventDto } from 'dtos/leisure/event.dto';
import { validateDto } from 'middleware/validation/leisure/validateDto';

const router = Router();

router.get('/', list);

router.get('/:id([0-9]+)', show);

router.post('/', [validateDto(validateCreateEventDto, 'Create', 'Event')], create);

router.patch('/:id([0-9]+)', [validateDto(validateUpdateEventDto, 'Update', 'Event')], edit);

router.delete('/:id([0-9]+)', destroy);

export default router;
