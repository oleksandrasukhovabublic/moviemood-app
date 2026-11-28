import { saveDb } from '../db.js';
import { HttpError } from '../utils/HttpError.js';
import { cleanString, makeInitials } from '../utils/validate.js';
import { publicUser } from './authController.js';

// PATCH /api/profile — змінює лише ті поля, які передали (name, handle, bio, avatar)
export function updateProfile(req, res) {
  const { name, handle, bio, avatar } = req.body;
  const user = req.user;

  if (name !== undefined) {
    const cleanName = cleanString(name);
    if (!cleanName) throw new HttpError(400, "Ім'я не може бути порожнім");
    user.name = cleanName;
    user.initials = makeInitials(cleanName);
  }

  if (handle !== undefined) {
    const cleanHandle = cleanString(handle).replace(/^@+/, '');
    if (!cleanHandle) throw new HttpError(400, "Ім'я користувача не може бути порожнім");
    user.handle = `@${cleanHandle}`;
  }

  if (bio !== undefined) user.bio = String(bio).slice(0, 300);

  if (avatar !== undefined) {
    // аватар — або порожній (прибрати), або картинка у форматі data-URL
    if (typeof avatar !== 'string' || (avatar && !avatar.startsWith('data:image/'))) {
      throw new HttpError(400, 'Аватар має бути зображенням');
    }
    user.avatar = avatar;
  }

  saveDb();
  res.json(publicUser(user));
}
