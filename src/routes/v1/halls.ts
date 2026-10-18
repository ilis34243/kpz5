import { Router } from 'express';

import { create, destroy, edit, list, show } from 'controllers/leisure/halls';
import { validateCreateHallDto, validateUpdateHallDto } from 'dtos/leisure/hall.dto';
import { validateDto } from 'middleware/validation/leisure/validateDto';

const router = Router();

router.get('/', list);

router.get('/:id([0-9]+)', show);

router.post('/', [validateDto(validateCreateHallDto, 'Create', 'Hall')], create);

router.patch('/:id([0-9]+)', [validateDto(validateUpdateHallDto, 'Update', 'Hall')], edit);

router.delete('/:id([0-9]+)', destroy);

export default router;
