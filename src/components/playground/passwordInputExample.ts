import type { PasswordInputProps } from '../ui'

export function passwordInputLabels(t: (text: string) => string): Pick<PasswordInputProps, 'strengthLabel' | 'showPasswordLabel' | 'hidePasswordLabel' | 'strengthLabels'> {
  return {
    showPasswordLabel: t('Показать пароль'),
    hidePasswordLabel: t('Скрыть пароль'),
    strengthLabel: t('Надёжность пароля'),
    strengthLabels: {
      0: t('Очень слабый'),
      1: t('Слабый'),
      2: t('Средний'),
      3: t('Хороший'),
      4: t('Сильный'),
      idle: t('Введите пароль'),
      pending: t('Оцениваем…'),
      error: t('Оценка недоступна'),
    },
  }
}
