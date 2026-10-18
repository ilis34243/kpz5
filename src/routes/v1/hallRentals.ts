import { Router } from 'express';

import { create, destroy, edit, list, show } from 'controllers/leisure/hallRentals';
import { validateCreateHallRentalDto, validateUpdateHallRentalDto } from 'dtos/leisure/hallRental.dto';
import { validateDto } from 'middleware/validation/leisure/validateDto';

const router = Router();

router.get('/', list);

router.get('/:id([0-9]+)', show);

router.post('/', [validateDto(validateCreateHallRentalDto, 'Create', 'Hall rental')], create);

router.patch('/:id([0-9]+)', [validateDto(validateUpdateHallRentalDto, 'Update', 'Hall rental')], edit);

router.delete('/:id([0-9]+)', destroy);

export default router;
