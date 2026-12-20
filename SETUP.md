# Настройка Git и доступа к репозиторию `MoriYorr2/mori-project`

Инструкция настраивает компьютер для работы с репозиторием
**https://github.com/MoriYorr2/mori-project** через аккаунт GitHub **MoriYorr2**
(`git pull` / `git push` без запроса пароля).

**Что понадобится**

- Windows 10/11, PowerShell и интернет.
- Доступ к аккаунту GitHub **MoriYorr2** (логин, пароль и 2FA, если включена) —
  один раз подтвердить вход в браузере.
- 5–10 минут.

> Это тот же аккаунт, что и на основном компьютере, поэтому приглашать
> «соавтора» в репозиторий не нужно: у `MoriYorr2` уже есть права на запись.
> На каждом компьютере просто выполняется вход под этим аккаунтом.

---

## Если ты AI-агент, и тебе скинули этот файл

Выполни за пользователя шаги 1–6:

1. Установи Git и GitHub CLI (шаг 1). Установка может занять пару минут.
2. Настрой Git (шаг 2).
3. Запусти вход (шаг 3). **Пароль от GitHub у пользователя не спрашивай** — он
   вводится только на сайте `github.com`. Покажи пользователю ссылку
   `https://github.com/login/device` и одноразовый код из вывода команды,
   дождись, пока он подтвердит вход, потом проверь `gh auth status`.
4. Склонируй репозиторий (шаг 4) и проверь `git pull` / `git push --dry-run` (шаг 5).

Если что-то не получается — смотри раздел «Если что-то не работает» в конце.

---

## Шаг 1. Установить Git и GitHub CLI

Открой **PowerShell** (Win → набери `PowerShell` → Enter) и выполни по очереди:

```powershell
winget install --id Git.Git -e --source winget --accept-source-agreements --accept-package-agreements
```

```powershell
winget install --id GitHub.cli -e --source winget --accept-source-agreements --accept-package-agreements
```

Дождись надписи «Успешно установлено» / «Successfully installed» в обеих командах.

**Закрой это окно PowerShell и открой новое** (чтобы команды стали доступны).
Проверь:

```powershell
git --version
gh --version
```

Обе команды должны вывести номер версии. Если пишет «не распознано» — перезагрузи
компьютер и проверь снова.

---

## Шаг 2. Настроить Git

Один раз на компьютере:

```powershell
git config --global user.name "MoriYorr2"
git config --global user.email "yourmori16@gmail.com"
git config --global init.defaultBranch main
git config --global core.autocrlf true
```

---

## Шаг 3. Войти в GitHub

```powershell
gh auth login --hostname github.com --git-protocol https --web
```

1. В терминале появится **одноразовый код** вида `ABCD-1234` — он также
   копируется в буфер обмена. **На почту код не приходит**, он показывается
   только в терминале.
2. Откроется браузер (если нет — открой вручную
   **https://github.com/login/device**).
3. Убедись, что на странице написано **Signed in as MoriYorr2** (если браузер
   вошёл в другой аккаунт — выйди из него или открой ссылку в режиме
   инкогнито и войди как MoriYorr2).
4. Введи код, нажми **Continue**, затем **Authorize github**.
5. Вернись в терминал — должно появиться `Logged in as MoriYorr2`.

Если код истёк или что-то пошло не так — просто запусти команду ещё раз.

Подключи сохранённый вход к Git и проверь:

```powershell
gh auth setup-git
gh auth status
```

В выводе должно быть: `Logged in to github.com account MoriYorr2` и
`Git operations protocol: https`.

---

## Шаг 4. Скачать репозиторий (клонировать)

```powershell
cd "$HOME\Documents"
git clone https://github.com/MoriYorr2/mori-project.git
cd mori-project
```

> Если папка `mori-project` уже есть (репозиторий уже клонировали раньше) —
> клонировать второй раз не нужно, просто перейди в неё: `cd "$HOME\Documents\mori-project"`.

---

## Шаг 5. Проверить, что всё работает

```powershell
git pull
git push --dry-run
```

- `git pull` → `Already up to date.` (или подтянет новые изменения).
- `git push --dry-run` → `Everything up-to-date` — значит, права на запись есть
  и пароль не запрашивается. Если вместо этого ошибка авторизации — вернись к шагу 3.

---

## Как работать дальше

```powershell
git pull                      # забрать изменения с GitHub (делай перед началом работы)
git add -A                    # добавить все изменения в коммит
git commit -m "что сделал"    # зафиксировать изменения
git push                      # отправить на GitHub
```

Рабочая папка: `C:\Users\<имя пользователя>\Documents\mori-project`.

---

## Если что-то не работает

| Проблема | Что сделать |
|---|---|
| `git` или `gh` «не распознано» | Открой **новое** окно PowerShell; если не помогло — перезагрузи компьютер |
| Страница просит код, а где его взять | Код показан в терминале после `gh auth login` (и скопирован в буфер обмена). На почту он не приходит |
| Код истёк / ошибка на странице device | Запусти `gh auth login ...` заново и используй новый код |
| `gh auth status` показывает не MoriYorr2 | `gh auth logout`, затем снова шаг 3 |
| `git push` просит пароль или пишет `Authentication failed` | Выполни `gh auth setup-git` и повтори; при необходимости переавторизуйся (шаг 3) |
| `fatal: not a git repository` | Ты не в папке проекта: `cd "$HOME\Documents\mori-project"` |
| `winget` не найден | Установи Git вручную с https://git-scm.com/download/win и GitHub CLI с https://cli.github.com/ |
| `git pull` пишет о конфликте | Не делай force push. Обратись к тому, кто сможет помочь разобрать конфликт |
