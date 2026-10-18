import { Router } from 'express';

import { create, destroy, edit, list, show } from 'controllers/leisure/clients';
import { validateCreateClientDto, validateUpdateClientDto } from 'dtos/leisure/client.dto';
import { validateDto } from 'middleware/validation/leisure/validateDto';

const router = Router();

router.get('/', list);

router.get('/:id([0-9]+)', show);

router.post('/', [validateDto(validateCreateClientDto, 'Create', 'Client')], create);

router.patch('/:id([0-9]+)', [validateDto(validateUpdateClientDto, 'Update', 'Client')], edit);

router.delete('/:id([0-9]+)', destroy);

export default router;
