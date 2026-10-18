import { Router } from 'express';

import { create, destroy, edit, list, show } from 'controllers/leisure/feedbacks';
import { validateCreateFeedbackDto, validateUpdateFeedbackDto } from 'dtos/leisure/feedback.dto';
import { validateDto } from 'middleware/validation/leisure/validateDto';

const router = Router();

router.get('/', list);

router.get('/:id([0-9]+)', show);

router.post('/', [validateDto(validateCreateFeedbackDto, 'Create', 'Feedback')], create);

router.patch('/:id([0-9]+)', [validateDto(validateUpdateFeedbackDto, 'Update', 'Feedback')], edit);

router.delete('/:id([0-9]+)', destroy);

export default router;
